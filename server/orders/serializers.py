from rest_framework import serializers
from .models import Order, OrderItem

class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product_name', 'product_price', 'quantity', 'size', 'color']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id', 'customer_name', 'customer_email', 'customer_phone',
            'shipping_address', 'tracking_token', 'coupon_code', 'welcome_message',
            'subtotal', 'shipping_cost', 'total',
            'status', 'items', 'created_at'
        ]

class OrderCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=200)
    customer_email = serializers.EmailField()
    customer_phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    shipping_address = serializers.CharField(max_length=1000)
    # Used to price shipping from the server-side wilaya table (orders/shipping.py).
    wilaya_id = serializers.IntegerField(required=False, allow_null=True)
    # Accepted for backwards compatibility with older clients and then IGNORED:
    # the view recomputes subtotal/shipping/total from the database.
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    shipping_cost = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    items = serializers.ListField(child=serializers.DictField(), max_length=50)
    
    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Order must contain at least one item.")
        for item in value:
            if 'product_id' not in item:
                raise serializers.ValidationError("Each item must have a product_id")
            if 'quantity' not in item:
                raise serializers.ValidationError("Each item must have a quantity")

            try:
                qty = int(item['quantity'])
            except (TypeError, ValueError):
                raise serializers.ValidationError(f"Invalid quantity: {item.get('quantity')}")
            if qty <= 0:
                raise serializers.ValidationError("Quantity must be greater than 0")

        return value