class CacheManager:
    """Centralized cache management for products and categories"""

    @staticmethod
    def invalidate_all():
        """Bump both version counters in the background.

        This is O(1) and runs in a daemon thread, so the HTTP response
        returns immediately. Any cached response keyed on the old
        version is now unreachable and will be evicted by Redis.
        """
        from .views import _bump_version, CATEGORY_VERSION_KEY, PRODUCT_VERSION_KEY
        _bump_version(CATEGORY_VERSION_KEY)
        _bump_version(PRODUCT_VERSION_KEY)