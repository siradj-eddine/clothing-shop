import logging

from django.core.mail import send_mail
from django.conf import settings
from django.utils.html import strip_tags

from .email_templates import get_order_confirmation_email, get_order_status_email

logger = logging.getLogger(__name__)


def send_order_confirmation_email(order, order_items):
    """Send order confirmation email to customer."""
    try:
        html_content = get_order_confirmation_email(order, order_items)
        send_mail(
            subject=f"Order Confirmation #{order.id} - Brother's Clothing",
            message=strip_tags(html_content),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[order.customer_email],
            html_message=html_content,
            fail_silently=False,
        )
        logger.info("Confirmation email sent for order %s", order.id)
        return True
    except Exception as e:
        logger.warning("Confirmation email failed for order %s: %s", order.id, e)
        return False


def send_order_status_email(order, old_status, new_status):
    """Send order status update email to customer."""
    try:
        html_content = get_order_status_email(order, old_status, new_status)
        send_mail(
            subject=f"Order #{order.id} Status Update - {new_status.upper()}",
            message=strip_tags(html_content),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[order.customer_email],
            html_message=html_content,
            fail_silently=False,
        )
        logger.info("Status email sent for order %s (%s -> %s)", order.id, old_status, new_status)
        return True
    except Exception as e:
        logger.warning("Status email failed for order %s: %s", order.id, e)
        return False
