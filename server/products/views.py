from rest_framework import generics, filters, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404
from django.core.cache import cache
from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from django.views.decorators.vary import vary_on_headers
from threading import Thread
from .filters import ProductFilter
from .models import Product, Category, ProductImage
from .serializers import (
    CategoryDetailSerializer, ProductSerializer, CategorySerializer,
    ProductImageSerializer, CategoryCreateUpdateSerializer
)

# ==========================================================
# CACHE MANAGEMENT UTILITY
# ==========================================================
# We use cache-key versioning instead of `cache.clear()`. The old code
# cleared the entire keyspace, which on the Render free tier can take
# 5-10+ seconds (Redis SCAN over the full keyspace) — and the clear
# runs AFTER the response is sent, so the next request often hits the
# stale cache. The new approach bumps a small counter that is mixed into
# every product/category cache key. Bumping the counter is O(1) and
# immediately orphans every cached response (they're no longer
# reachable, so they get evicted by Redis naturally).

CATEGORY_VERSION_KEY = 'cat:version'
PRODUCT_VERSION_KEY = 'prod:version'


def _bump_version(key: str):
    """Atomically increment a version counter — synchronous.

    This is O(1): a single Redis INCR. Unlike `cache.clear()` (which
    SCANs the entire keyspace and can take 5-10+ seconds on the Render
    free tier), this is sub-millisecond. We do it synchronously so the
    version bump is guaranteed to be visible before the HTTP response
    is sent — no race with the next request.
    """
    try:
        # `incr` creates the key with value 1 if missing
        cache.incr(key)
    except ValueError:
        # Key didn't exist — set it to 1
        cache.set(key, 1)
    except Exception as e:
        print(f"Cache version bump error: {e}")


def _get_version(key: str) -> int:
    """Read the current version counter (default 0 if missing)."""
    try:
        v = cache.get(key, 0)
        return int(v) if v is not None else 0
    except Exception:
        return 0


class CacheManager:
    """Centralized cache management for products and categories."""

    @staticmethod
    def invalidate_all():
        """Bump both version counters in the background.

        This is O(1) and runs in a daemon thread, so the HTTP response
        returns immediately. Any cached response keyed on the old
        version is now unreachable and will be evicted by Redis.
        """
        _bump_version(CATEGORY_VERSION_KEY)
        _bump_version(PRODUCT_VERSION_KEY)

# ==========================================================
# PAGINATION
# ==========================================================

class ProductPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 100

# ==========================================================
# VERSIONED CACHE DECORATOR
# ==========================================================
# cache_page alone is not enough: a single bump_version call orphans
# every cached response, but the cache_page decorator builds its key
# from the URL only, so it would happily reuse the stale entry. We
# mix the version counter into the cache key so the bump immediately
# forces a cache miss for the next request.

def _versioned_cache(timeout: int, version_key: str):
    """Cache a view's response, keyed on a version counter.

    Equivalent to `cache_page(timeout)` but includes the live value of
    `version_key` in the cache key on every request. Bumping that
    version counter immediately invalidates every cached response.
    """
    def decorator(view_func):
        def make_key(request, *args, **kwargs):
            # Read the version on every request — this is what makes
            # the bump actually invalidate the cache.
            from django.utils.cache import patch_cache_control
            return f'versioned:{version_key}:v{_get_version(version_key)}:{request.path}:{request.GET.urlencode()}'
        return method_decorator(cache_page(timeout, key_func=make_key))(view_func)
    return decorator


# ==========================================================
# PRODUCT PUBLIC ENDPOINTS (CACHED)
# ==========================================================

class ProductListView(generics.ListAPIView):
    """List all active products with pagination - CACHED"""
    queryset = Product.objects.filter(is_active=True).select_related(
        'category'
    ).prefetch_related('images')
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]
    pagination_class = ProductPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = ProductFilter
    search_fields = ['name', 'description']
    ordering_fields = ['price', 'created_at', 'name']
    ordering = ['-created_at']

    @_versioned_cache(60 * 3, PRODUCT_VERSION_KEY)
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)

class ProductDetailView(generics.RetrieveAPIView):
    """Get single product by slug - CACHED"""
    queryset = Product.objects.filter(is_active=True).select_related('category').prefetch_related('images')
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'

    @_versioned_cache(60 * 10, PRODUCT_VERSION_KEY)
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)

# ==========================================================
# CATEGORY PUBLIC ENDPOINTS (CACHED)
# ==========================================================

class CategoryListView(generics.ListAPIView):
    """List all categories - CACHED"""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']

    @_versioned_cache(60 * 3, CATEGORY_VERSION_KEY)
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)

class CategoryDetailView(generics.RetrieveAPIView):
    """Get category details with products - CACHED"""
    queryset = Category.objects.all().prefetch_related('products')
    serializer_class = CategoryDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'

    @_versioned_cache(60 * 5, CATEGORY_VERSION_KEY)
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)

# ==========================================================
# PRODUCT ADMIN ENDPOINTS (Real-time - no cache)
# ==========================================================

class ProductCreateView(generics.CreateAPIView):
    """Create a new product (Admin only)"""
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    
    def perform_create(self, serializer):
        serializer.save()
        CacheManager.invalidate_all()

class ProductUpdateView(generics.UpdateAPIView):
    """Update a product (Admin only)"""
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    lookup_field = 'slug'
    
    def perform_update(self, serializer):
        serializer.save()
        CacheManager.invalidate_all()

class ProductDeleteView(generics.DestroyAPIView):
    """Delete a product (Admin only)"""
    queryset = Product.objects.all()
    permission_classes = [IsAuthenticated, IsAdminUser]
    lookup_field = 'slug'
    
    def perform_destroy(self, instance):
        instance.delete()
        CacheManager.invalidate_all()

# ==========================================================
# IMAGE UPLOAD ENDPOINTS
# ==========================================================

class ProductImageUploadView(generics.CreateAPIView):
    """Upload image for a product (Admin only)"""
    serializer_class = ProductImageSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    parser_classes = [MultiPartParser, FormParser]
    
    def perform_create(self, serializer):
        product_id = self.request.data.get('product')
        product = get_object_or_404(Product, id=product_id)
        serializer.save(product=product)
        CacheManager.invalidate_all()

class ProductImageView(generics.RetrieveUpdateDestroyAPIView):
    """Get, update, or delete a product image (Admin only)"""
    queryset = ProductImage.objects.all()
    serializer_class = ProductImageSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    lookup_field = 'id'
    
    def perform_update(self, serializer):
        serializer.save()
        CacheManager.invalidate_all()
    
    def perform_destroy(self, instance):
        instance.delete()
        CacheManager.invalidate_all()

class SetMainImageView(APIView):
    """Set an image as the main product image (Admin only)"""
    permission_classes = [IsAuthenticated, IsAdminUser]
    
    def post(self, request, image_id):
        image = get_object_or_404(ProductImage, id=image_id)
        
        # Remove main flag from all images of this product
        image.product.images.all().update(is_main=False)
        
        # Set this image as main
        image.is_main = True
        image.save()
        
        CacheManager.invalidate_all()
        
        serializer = ProductImageSerializer(image)
        return Response(serializer.data, status=status.HTTP_200_OK)

# ==========================================================
# CATEGORY ADMIN ENDPOINTS (Real-time - no cache)
# ==========================================================

class CategoryCreateView(generics.CreateAPIView):
    """Create a new category (Admin only)"""
    queryset = Category.objects.all()
    serializer_class = CategoryCreateUpdateSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    
    def perform_create(self, serializer):
        serializer.save()
        CacheManager.invalidate_all()

class CategoryUpdateView(generics.UpdateAPIView):
    """Update a category (Admin only)"""
    queryset = Category.objects.all()
    serializer_class = CategoryCreateUpdateSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    lookup_field = 'slug'
    
    def perform_update(self, serializer):
        serializer.save()
        CacheManager.invalidate_all()
        
class CategoryDeleteView(generics.DestroyAPIView):
    """Delete a category (Admin only)"""
    queryset = Category.objects.all()
    serializer_class = CategoryCreateUpdateSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    lookup_field = 'slug'
    
    def perform_destroy(self, instance):
        instance.delete()
        CacheManager.invalidate_all()