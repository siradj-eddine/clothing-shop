from django.contrib import admin
from .models import Order, OrderItem
from .email_service import send_order_status_email
import logging

logger = logging.getLogger(__name__)

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['product_name', 'product_price', 'quantity']

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'customer_name', 'customer_email', 'total', 'status', 'created_at', 'tracking_token']
    list_filter = ['status', 'created_at']
    search_fields = ['customer_name', 'customer_email', 'tracking_token']
    readonly_fields = ['total', 'created_at', 'tracking_token']
    inlines = [OrderItemInline]

    actions = ['mark_as_paid', 'mark_as_shipped', 'mark_as_delivered']

    def save_model(self, request, obj, form, change):
        old_status = None
        if change:
            try:
                old_status = Order.objects.get(pk=obj.pk).status
            except Order.DoesNotExist:
                pass
        super().save_model(request, obj, form, change)
        new_status = obj.status
        if change and old_status != new_status:
            try:
                send_order_status_email(obj, old_status, new_status)
            except Exception as e:
                logger.warning("Status email failed in admin for order %s: %s", obj.id, e)

    def mark_as_paid(self, request, queryset):
        for order in queryset:
            old_status = order.status
            if old_status != 'paid':
                order.status = 'paid'
                order.save(update_fields=['status', 'updated_at'])
                try:
                    send_order_status_email(order, old_status, 'paid')
                except Exception as e:
                    logger.warning("Status email failed in mark_as_paid action for order %s: %s", order.id, e)
    mark_as_paid.short_description = 'Mark as Paid'

    def mark_as_shipped(self, request, queryset):
        for order in queryset:
            old_status = order.status
            if old_status != 'shipped':
                order.status = 'shipped'
                order.save(update_fields=['status', 'updated_at'])
                try:
                    send_order_status_email(order, old_status, 'shipped')
                except Exception as e:
                    logger.warning("Status email failed in mark_as_shipped action for order %s: %s", order.id, e)
    mark_as_shipped.short_description = 'Mark as Shipped'

    def mark_as_delivered(self, request, queryset):
        for order in queryset:
            old_status = order.status
            if old_status != 'delivered':
                order.status = 'delivered'
                order.save(update_fields=['status', 'updated_at'])
                try:
                    send_order_status_email(order, old_status, 'delivered')
                except Exception as e:
                    logger.warning("Status email failed in mark_as_delivered action for order %s: %s", order.id, e)
    mark_as_delivered.short_description = 'Mark as Delivered'