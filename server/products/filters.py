"""Query filters for the public product list.

The storefront sidebar sends category / size / price / in-stock filters to
GET /api/products/. Before this FilterSet existed the view only declared
`filterset_fields = ['category__slug', 'is_active']`, and django-filter
silently drops query parameters it does not know about -- so `size` and
`price__lte` were ignored and the filters appeared to do nothing.
"""
import django_filters
from django.db.models import TextField
from django.db.models.functions import Cast

from .models import Product


class ProductFilter(django_filters.FilterSet):
    """Filters for Product, matching the parameter names the storefront sends."""

    # `category__slug` is the parameter the storefront has always used; keep it
    # so existing bundles (and bookmarked URLs) keep working.
    category__slug = django_filters.CharFilter(field_name='category__slug', lookup_expr='iexact')
    category = django_filters.NumberFilter(field_name='category_id')

    min_price = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = django_filters.NumberFilter(field_name='price', lookup_expr='lte')
    # Django-lookup style aliases, still sent by older client bundles.
    price__gte = django_filters.NumberFilter(field_name='price', lookup_expr='gte')
    price__lte = django_filters.NumberFilter(field_name='price', lookup_expr='lte')

    size = django_filters.CharFilter(method='filter_size')
    color = django_filters.CharFilter(method='filter_color')
    in_stock = django_filters.BooleanFilter(method='filter_in_stock')

    class Meta:
        model = Product
        fields = []

    def filter_size(self, queryset, name, value):
        return self._filter_json_list(queryset, 'sizes', value)

    def filter_color(self, queryset, name, value):
        return self._filter_json_list(queryset, 'colors', value)

    def _filter_json_list(self, queryset, field, value):
        """Match a single entry of a JSONField list (Product.sizes / .colors).

        `sizes` holds something like ["XS", "S", "M"]. The `contains` lookup
        would be the natural choice, but SQLite (used by brain.test_settings)
        does not support it on JSONField, so cast the column to text and match
        the *quoted* value. The quotes matter: searching for S without them
        would also match XS.
        """
        value = (value or '').strip()
        if not value:
            return queryset
        alias = f'_{field}_text'
        return queryset.annotate(
            **{alias: Cast(field, output_field=TextField())}
        ).filter(**{f'{alias}__icontains': f'"{value}"'})

    def filter_in_stock(self, queryset, name, value):
        if value is None:
            return queryset
        return queryset.filter(stock__gt=0) if value else queryset.filter(stock__lte=0)
