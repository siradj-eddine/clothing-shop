from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.core.cache import cache
import logging
from .models import Product, Category

logger = logging.getLogger(__name__)

# Redis import - COMMENTED for Render free tier
# Uncomment when you upgrade to a paid plan with Redis
# from django_redis import get_redis_connection

@receiver([post_save, post_delete], sender=Product)
@receiver([post_save, post_delete], sender=Category)
def clear_all_cache(sender, instance, **kwargs):
    """Clear ALL cache when products or categories change"""

    # Clear default cache (always works)
    cache.clear()

    # ==========================================================
    # REDIS CACHE CLEARING - COMMENTED FOR FREE TIER
    # ==========================================================
    # When you upgrade to a paid Render plan with Redis,
    # uncomment the lines below to also clear Redis cache.
    #
    # try:
    #     redis_conn = get_redis_connection("default")
    #     redis_conn.flushall()
    #     logger.info("Redis cache cleared due to %s change", sender.__name__)
    # except Exception as e:
    #     logger.warning("Redis not available: %s", e)
    # ==========================================================

    logger.debug("Cache cleared due to %s change", sender.__name__)