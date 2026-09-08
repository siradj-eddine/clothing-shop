class CacheManager:
    """Centralized cache management for products and categories"""

    @staticmethod
    def invalidate_all():
        """Bump both version counters synchronously.

        This is O(1): two Redis INCR operations. Unlike cache.clear(),
        it does not scan the entire keyspace, so admin requests stay fast.
        """
        from .views import _bump_version, CATEGORY_VERSION_KEY, PRODUCT_VERSION_KEY
        _bump_version(CATEGORY_VERSION_KEY)
        _bump_version(PRODUCT_VERSION_KEY)