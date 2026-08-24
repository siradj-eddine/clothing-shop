from django.db.models import Sum
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product

from .models import Cart, CartItem
from .serializers import AddToCartSerializer, CartSerializer, UpdateCartItemSerializer

# Upper bound per cart line, so a single line cannot be inflated absurdly even
# when a product has a huge stock figure. Mirrors orders.views.MAX_ITEM_QUANTITY.
MAX_ITEM_QUANTITY = 100


def get_or_create_cart(request):
    """Get or create the cart for the current session.

    Creating the session here is what makes the guest cart persist: it forces
    Django to issue a sessionid cookie on the response.
    """
    if not request.session.session_key:
        request.session.create()

    cart, _created = Cart.objects.get_or_create(session_key=request.session.session_key)
    return cart


def quantity_in_cart(cart, product, exclude_item_id=None):
    """Units of `product` already in this cart.

    CartItem is unique per (cart, product, size, color), so the same product
    can sit on several lines; stock has to be checked against their sum, not
    against a single line.
    """
    items = cart.items.filter(product=product)
    if exclude_item_id is not None:
        items = items.exclude(id=exclude_item_id)
    return items.aggregate(total=Sum('quantity'))['total'] or 0


def stock_error(product, available):
    """400 response explaining how many units the shopper may still take."""
    if available <= 0:
        message = f'"{product.name}" is out of stock.'
    else:
        message = f'Only {available} more in stock for "{product.name}".'
    return Response(
        {'error': message, 'available': available},
        status=status.HTTP_400_BAD_REQUEST,
    )


class CartView(APIView):
    """Get current cart"""

    def get(self, request):
        cart = get_or_create_cart(request)
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class AddToCartView(APIView):
    """Add a product to the cart, bounded by the stock on record."""

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart = get_or_create_cart(request)
        product = get_object_or_404(Product, id=serializer.validated_data['product_id'])

        if not product.is_active:
            return Response(
                {'error': 'Product is not available'}, status=status.HTTP_400_BAD_REQUEST
            )

        quantity = serializer.validated_data['quantity']
        size = serializer.validated_data.get('size') or ''
        color = serializer.validated_data.get('color') or ''

        cart_item = CartItem.objects.filter(
            cart=cart, product=product, size=size, color=color
        ).first()
        on_this_line = cart_item.quantity if cart_item else 0
        on_other_lines = quantity_in_cart(
            cart, product, exclude_item_id=cart_item.id if cart_item else None
        )
        wanted = on_this_line + quantity

        if wanted + on_other_lines > product.stock:
            return stock_error(product, max(product.stock - on_other_lines - on_this_line, 0))

        if wanted > MAX_ITEM_QUANTITY:
            return Response(
                {'error': f'You can order at most {MAX_ITEM_QUANTITY} of the same item.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if cart_item is None:
            CartItem.objects.create(
                cart=cart, product=product, size=size, color=color, quantity=quantity
            )
        else:
            cart_item.quantity = wanted
            cart_item.save(update_fields=['quantity'])

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class UpdateCartItemView(APIView):
    """Set the quantity of one cart line."""

    def put(self, request, item_id):
        serializer = UpdateCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart = get_or_create_cart(request)
        cart_item = CartItem.objects.filter(id=item_id, cart=cart).select_related('product').first()
        if cart_item is None:
            # Friendlier than DRF's bare {"detail": "Not found."}: the usual
            # cause is a stale tab whose item was already removed.
            return Response(
                {'error': 'That item is no longer in your cart.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        quantity = serializer.validated_data['quantity']

        if quantity <= 0:
            cart_item.delete()
            return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

        product = cart_item.product
        on_other_lines = quantity_in_cart(cart, product, exclude_item_id=cart_item.id)
        if quantity + on_other_lines > product.stock:
            return stock_error(product, max(product.stock - on_other_lines, 0))

        cart_item.quantity = quantity
        cart_item.save(update_fields=['quantity'])

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class RemoveFromCartView(APIView):
    """Remove one line from the cart."""

    def delete(self, request, item_id):
        cart = get_or_create_cart(request)
        cart_item = CartItem.objects.filter(id=item_id, cart=cart).first()
        if cart_item is None:
            # Already gone: report the current cart so the UI can settle
            # instead of showing an error for something the shopper wanted.
            return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)

        cart_item.delete()
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class ClearCartView(APIView):
    """Empty the cart."""

    def delete(self, request):
        cart = get_or_create_cart(request)
        cart.items.all().delete()
        return Response({'message': 'Cart cleared'}, status=status.HTTP_200_OK)
