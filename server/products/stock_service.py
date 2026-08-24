import logging

from django.db import transaction
from django.db.models import F

from .models import Product

logger = logging.getLogger(__name__)


class InsufficientStock(Exception):
    """An order line cannot be satisfied from the stock on record."""


class StockService:
    """Stock bookkeeping for orders.

    There used to be a cache-backed "reservation" layer here, but the cache on
    this deployment is a per-process LocMemCache (no Redis on the free tier)
    that products/signals.py clears on every product save, so reservations were
    invisible across workers and vanished at random. The cart now validates
    directly against Product.stock (see cart/views.py) and this class only
    handles the one place stock actually changes: order confirmation.
    """

    @staticmethod
    def confirm_stock_deduction(order, items_data):
        """Permanently deduct stock for an order. True on success.

        The whole deduction is a single transaction, so a line that cannot be
        satisfied rolls every earlier line back -- an order can never leave
        stock partially decremented. The try/except has to stay OUTSIDE the
        atomic block; swallowing the exception inside it would let the earlier
        UPDATEs commit.

        `filter(stock__gte=...).update(stock=F('stock') - ...)` does the check
        and the decrement in one statement, so two concurrent orders cannot both
        read the same stock figure and oversell it.
        """
        try:
            with transaction.atomic():
                for item_data in items_data:
                    product_id = item_data['product_id']
                    quantity = item_data['quantity']
                    updated = Product.objects.filter(
                        id=product_id, stock__gte=quantity
                    ).update(stock=F('stock') - quantity)
                    if not updated:
                        raise InsufficientStock(
                            f'product {product_id}: {quantity} requested, not available'
                        )
            return True
        except InsufficientStock as e:
            logger.warning("Stock deduction failed for order %s: %s", order.id, e)
            return False
