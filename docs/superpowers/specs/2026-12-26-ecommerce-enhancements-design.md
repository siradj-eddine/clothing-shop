# E-Commerce Enhancements & Marketing Landing Pages Design Specification

## Overview
This specification details the enhancements for the clothing shop e-commerce platform:
1. **Product Promo Pricing**: Optional promotional price alongside the regular price.
2. **Order Tracking System**: Auto-generated tracking token per order, tracking API, and customer-facing tracking page + email inclusion.
3. **Automated Email Notifications**: Order confirmation email on placement, and 10% discount coupon email when order status is marked as `paid`.
4. **UX Enhancements**: Wishlist (Favorites), Product Quick View Modal, and Recently Viewed Products.
5. **High-Converting Product Detail Landing Page**: Redesigned `/product/[slug]` optimized for sponsored traffic with marketing psychology, trust badges, stock urgency, and social proof.

---

## 1. Backend Changes (Django)

### Product Model (`server/products/models.py`)
- Add `promo_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)`
- Update `ProductSerializer` to include `promo_price`.
- Update Django Admin `ProductAdmin` to include `promo_price` in fields and list display.

### Order Model (`server/orders/models.py`)
- Add `tracking_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False, db_index=True)`
- Update `OrderSerializer` to include `tracking_token`.
- Add an API endpoint `/api/orders/track/?token=<uuid>` or `/api/orders/track/{token}/`.

### Automated Email System (`server/orders/signals.py` or signals/views)
- **Order Creation Signal / View Logic:**
  - When an `Order` is created, trigger an email via `Anymail` / `Resend` thanking the customer, showing items, totals, shipping address, and their tracking code/link.
- **Order Status Change to Paid Signal (`post_save`):**
  - When `order.status` changes to `'paid'`, send a congratulatory email with a 10% promo coupon code (e.g. `VIP10` or unique generated code) for their next order.

---

## 2. Frontend Changes (Next.js)

### Product Listing & Catalog
- **Promo Price Display:** Show strikethrough regular price and highlighted promo price.
- **Wishlist Context & Page (`/wishlist`):** `localStorage`-backed favorites with heart icon toggle on product cards.
- **Quick View Modal:** Modal allowing quick inspection, size selection, and add-to-cart from the product grid.
- **Recently Viewed Products:** Automatically records viewed products in `localStorage` and displays a carousel/grid.

### Order Tracking Page (`/track`)
- Dedicated page where users enter their tracking code to view live order status, items, and shipping progress.
- Order success page prominently displays the tracking token with a copy-to-clipboard button.

### Product Detail Landing Page (`/product/[slug]`)
- Redesigned with high-converting marketing psychology:
  - Trust badges (Cash on Delivery, Fast Delivery across 58 wilayas, 100% Quality Guarantee).
  - Stock urgency indicator ("Only a few left in stock").
  - Rich customer reviews & ratings.
  - Sticky mobile "Add to Cart" CTA bar.
  - FAQ section and size guide preview.
