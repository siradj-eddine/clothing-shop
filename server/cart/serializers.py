from rest_framework import serializers

from .models import Cart, CartItem

# Keep in step with cart.views.MAX_ITEM_QUANTITY.
MAX_ITEM_QUANTITY = 100


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    product_price = serializers.DecimalField(
        source='product.price', read_only=True, max_digits=10, decimal_places=2
    )
    product_image = serializers.SerializerMethodField()
    product_stock = serializers.IntegerField(source='product.stock', read_only=True)
    max_quantity = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'product', 'product_name', 'product_slug', 'product_price',
                  'product_image', 'product_stock', 'quantity', 'max_quantity',
                  'size', 'color', 'subtotal']

    def get_product_image(self, obj):
        images = list(obj.product.images.all())
        main_image = next((image for image in images if image.is_main), None)
        chosen = main_image or (images[0] if images else None)
        return chosen.image.url if chosen else None

    def get_max_quantity(self, obj):
        """Ceiling the quantity stepper should offer for this line.

        Sibling lines of the same product (a different size or colour) are not
        subtracted here -- that would cost a query per line. The server still
        enforces the exact limit on update, and answers with the real figure.
        """
        return min(obj.product.stock, MAX_ITEM_QUANTITY)

    def get_subtotal(self, obj):
        return float(obj.product.price) * obj.quantity


class AddToCartSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=MAX_ITEM_QUANTITY, default=1)
    size = serializers.CharField(max_length=10, required=False, allow_blank=True)
    color = serializers.CharField(max_length=50, required=False, allow_blank=True)


class UpdateCartItemSerializer(serializers.Serializer):
    # 0 means "remove this line"; the upper bound stops a tampered request from
    # parking an absurd quantity in the cart.
    quantity = serializers.IntegerField(min_value=0, max_value=MAX_ITEM_QUANTITY)


class CartSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()
    total_items = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'session_key', 'items', 'total', 'total_items', 'created_at', 'updated_at']

    def _lines(self, obj):
        """Cart lines, fetched once per cart and reused by every field.

        Without this each of items/total/total_items re-queried the lines and
        then loaded every product row again, one query per line.
        """
        cache = getattr(self, '_line_cache', None)
        if cache is None:
            cache = self._line_cache = {}
        if obj.pk not in cache:
            cache[obj.pk] = list(
                obj.items.select_related('product').prefetch_related('product__images')
            )
        return cache[obj.pk]

    def get_items(self, obj):
        return CartItemSerializer(self._lines(obj), many=True, context=self.context).data

    def get_total(self, obj):
        return sum(float(item.product.price) * item.quantity for item in self._lines(obj))

    def get_total_items(self, obj):
        return sum(item.quantity for item in self._lines(obj))
