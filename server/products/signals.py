from django.db.models.signals import pre_save, post_save, post_delete
from django.dispatch import receiver
from django.core.cache import cache
import logging
from .models import Product, Category

logger = logging.getLogger(__name__)

# Import the version bump utility (same file, same module structure)
from .views import _bump_version, CATEGORY_VERSION_KEY, PRODUCT_VERSION_KEY


@receiver([post_save, post_delete], sender=Product)
@receiver([post_save, post_delete], sender=Category)
def bump_version_on_change(sender, instance, **kwargs):
    """Bump the cache version counter on any Product/Category change.

    The old code called `cache.clear()` synchronously here, which on the
    Render free tier could take 5-10+ seconds and block the admin request
    (and the user's browser tab). The new versioned-cache approach uses
    an O(1) Redis INCR instead of a full keyspace SCAN.
    """
    try:
        if sender.__name__ == 'Product':
            _bump_version(PRODUCT_VERSION_KEY)
        else:
            _bump_version(CATEGORY_VERSION_KEY)
        logger.info("Cache version bumped for %s", sender.__name__)
    except Exception as e:
        logger.warning("Cache version bump failed: %s", e)