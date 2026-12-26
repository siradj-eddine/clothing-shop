from .email_service import send_order_confirmation_email, send_order_status_email

def send_paid_coupon_email(order):
    """Convenience function for sending paid status email with 10% coupon."""
    return send_order_status_email(order, 'pending', 'paid')
