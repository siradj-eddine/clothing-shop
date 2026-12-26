import logging
from decimal import Decimal

from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny

from .models import Order, OrderItem, Coupon
from .serializers import OrderSerializer, OrderCreateSerializer
from .email_service import send_order_confirmation_email, send_order_status_email
from .shipping import FREE_SHIPPING_THRESHOLD, resolve_shipping_cost
from products.models import Product
from products.stock_service import StockService

logger = logging.getLogger(__name__)

# Guard rails for order creation.
MAX_ITEM_QUANTITY = 100  # per line item


class OrderListView(generics.ListAPIView):
    queryset = Order.objects.all().order_by('-created_at')
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]


class OrderTrackView(generics.RetrieveAPIView):
    """
    GET -> track order by tracking_token (query param ?token=... or URL path /track/<token>/)
    """
    serializer_class = OrderSerializer
    permission_classes = [AllowAny]
    queryset = Order.objects.all()
    lookup_field = 'tracking_token'

    def get_object(self):
        token = self.request.query_params.get('token') or self.kwargs.get('token')
        if not token:
            from rest_framework.exceptions import NotFound
            raise NotFound("Tracking token not provided.")
        try:
            return Order.objects.get(tracking_token=token)
        except (Order.DoesNotExist, ValueError, TypeError):
            from rest_framework.exceptions import NotFound
            raise NotFound("Order not found.")


class OrderDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET              -> a customer can read their own order by passing a
                        matching ?email=; staff can read any order.
    PUT/PATCH/DELETE -> staff only.
    """
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    lookup_field = 'pk'

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated(), IsAdminUser()]

    @staticmethod
    def _is_staff(request):
        user = getattr(request, 'user', None)
        return bool(user and user.is_authenticated and user.is_staff)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        if not self._is_staff(request):
            provided = (request.query_params.get('email') or '').strip().lower()
            expected = (instance.customer_email or '').strip().lower()
            if not provided or provided != expected:
                # Do not disclose whether the order exists to an unauthorized caller.
                return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def update(self, request, *args, **kwargs):
        """Update an order (staff) and notify the customer on status change."""
        instance = self.get_object()
        old_status = instance.status
        new_status = request.data.get('status')

        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        if new_status and new_status != old_status:
            if new_status == 'paid' and not instance.coupon_code:
                code = f"VIP10-{instance.tracking_token.hex[:6].upper()}"
                instance.coupon_code = code
                instance.save(update_fields=['coupon_code'])
                Coupon.objects.get_or_create(code=code, defaults={'discount_percent': 10, 'is_active': True})
            try:
                send_order_status_email(instance, old_status, new_status)
            except Exception as e:
                logger.warning("Status email failed for order %s: %s", instance.id, e)

        return Response(serializer.data)


class OrderCreateView(generics.CreateAPIView):
    serializer_class = OrderCreateSerializer
    permission_classes = [AllowAny]
    throttle_scope = 'orders'

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        # --- Price every line from the DATABASE; never trust client-sent prices. ---
        priced_items = []
        subtotal = Decimal('0')
        for item in data['items']:
            quantity = int(item['quantity'])
            if quantity <= 0 or quantity > MAX_ITEM_QUANTITY:
                return Response(
                    {'error': 'Invalid quantity for one or more items.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            try:
                product = Product.objects.get(id=item.get('product_id'), is_active=True)
            except (Product.DoesNotExist, ValueError, TypeError):
                return Response(
                    {'error': 'One or more products are unavailable.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            subtotal += product.price * quantity
            priced_items.append({
                'product': product,
                'quantity': quantity,
                'size': item.get('size', ''),
                'color': item.get('color', ''),
            })

        # Shipping is priced from the server-side wilaya table. Any
        # shipping_cost in the request body is ignored outright.
        shipping_cost, resolved_wilaya_id = resolve_shipping_cost(
            subtotal,
            wilaya_id=data.get('wilaya_id'),
            shipping_address=data['shipping_address'],
        )
        if resolved_wilaya_id is None and subtotal < FREE_SHIPPING_THRESHOLD:
            logger.warning(
                "Could not resolve wilaya for an order; charged default shipping %s",
                shipping_cost,
            )

        total = subtotal + shipping_cost

        order = Order.objects.create(
            customer_name=data['customer_name'],
            customer_email=data['customer_email'],
            customer_phone=data.get('customer_phone', ''),
            shipping_address=data['shipping_address'],
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            total=total,
            status='pending',
        )

        # Snapshot each line from the trusted product record.
        order_items = []
        items_data = []
        for entry in priced_items:
            product = entry['product']
            order_items.append(OrderItem.objects.create(
                order=order,
                product_name=product.name,
                product_price=product.price,
                quantity=entry['quantity'],
                size=entry['size'],
                color=entry['color'],
            ))
            items_data.append({'product_id': product.id, 'quantity': entry['quantity']})

        # Permanently deduct stock (row-locked, atomic).
        if not StockService.confirm_stock_deduction(order, items_data):
            order.status = 'cancelled'
            order.save(update_fields=['status'])
            return Response(
                {'error': 'Stock unavailable. Order cancelled.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # A failed confirmation email must never break order creation.
        try:
            send_order_confirmation_email(order, order_items)
        except Exception as e:
            logger.warning("Confirmation email failed for order %s: %s", order.id, e)

        # Clear the guest cart tied to this session, if any.
        session_key = request.session.session_key
        if session_key:
            try:
                from cart.models import Cart
                Cart.objects.filter(session_key=session_key).delete()
            except Exception as e:
                logger.warning("Failed to clear cart for session %s: %s", session_key, e)

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
