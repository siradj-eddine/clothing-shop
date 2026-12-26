# E-Commerce Enhancements & Marketing Landing Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement product promo pricing, order tracking, automated email notifications (order confirmation & paid status coupon), wishlist, quick view, recently viewed products, and high-converting product detail landing pages.

**Architecture:** Django REST Framework backend with new fields (`promo_price` on Product, `tracking_token` on Order) and email signals/views via Resend/Anymail. Next.js App Router frontend with React Context for Wishlist, Quick View modal, Recently Viewed tracker, order tracking page, and marketing-optimized product landing pages.

**Tech Stack:** Django, Django REST Framework, PostgreSQL/SQLite, Next.js, React, Tailwind CSS, Framer Motion, Axios, React Hot Toast, i18next.

**Spec:** `docs/superpowers/specs/2026-12-26-ecommerce-enhancements-design.md`

## Global Constraints
- Support both regular price and optional promotional price on products.
- Auto-generate unique tracking tokens for orders and send them via confirmation email.
- Send automated email with 10% coupon when order status is updated to `paid`.
- Product detail page must function as a high-converting marketing landing page for sponsored traffic.
- Maintain existing architecture, styling tokens, and i18n support.

---

### Task 1: Backend Product Promo Pricing

**Files:**
- Modify: `server/products/models.py`
- Modify: `server/products/serializers.py`
- Modify: `server/products/admin.py`
- Test: `server/products/tests.py` (or create if needed)

**Interfaces:**
- Consumes: Product model and serializer.
- Produces: `promo_price` field on Product API (`/api/products/`).

- [ ] **Step 1: Add `promo_price` to Product model**

Modify `server/products/models.py`:
```python
class Product(models.Model):
    # ... existing fields ...
    price = models.DecimalField(max_digits=10, decimal_places=2, db_index=True)
    promo_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, db_index=True)
    # ... rest of model ...
```

- [ ] **Step 2: Update ProductSerializer**

Modify `server/products/serializers.py` to include `promo_price` in fields list.

- [ ] **Step 3: Update Django Admin**

Modify `server/products/admin.py` to include `promo_price` in `list_display` and fieldsets.

- [ ] **Step 4: Create and apply database migration**

Run: `python server/manage.py makemigrations products; python server/manage.py migrate`
Expected: Migration created and applied successfully.

- [ ] **Step 5: Commit changes**

```bash
git add server/products/models.py server/products/serializers.py server/products/admin.py server/products/migrations/
git commit -m "feat(products): add optional promo_price field to Product model and admin"
```

---

### Task 2: Backend Order Tracking & Automated Emails

**Files:**
- Modify: `server/orders/models.py`
- Modify: `server/orders/serializers.py`
- Modify: `server/orders/views.py` (or urls.py)
- Create: `server/orders/emails.py`
- Modify: `server/orders/admin.py`

**Interfaces:**
- Consumes: Order model, Resend/Anymail email backend.
- Produces: `tracking_token` field on Order, order tracking API endpoint (`/api/orders/track/`), and automated email triggers on order creation and status change to `paid`.

- [ ] **Step 1: Add `tracking_token` to Order model**

Modify `server/orders/models.py`:
```python
import uuid

class Order(models.Model):
    # ... existing fields ...
    tracking_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False, db_index=True)
    # ... rest of model ...
```

- [ ] **Step 2: Create email sender utility (`server/orders/emails.py`)**

```python
from django.core.mail import send_mail
from django.conf import settings

def send_order_confirmation_email(order):
    subject = f"Order Confirmation #{order.id} - Thank You!"
    tracking_url = f"{settings.FRONTEND_URL}/track?token={order.tracking_token}" if hasattr(settings, 'FRONTEND_URL') else f"https://clothing-shop-livid.vercel.app/track?token={order.tracking_token}"
    message = f"""
Hi {order.customer_name},

Thank you for your order! We have received your order #{order.id} and are getting it ready.

Order Total: {order.total} DZD
Shipping Address: {order.shipping_address}

You can track your order status anytime using your tracking code:
Tracking Code: {order.tracking_token}
Tracking Link: {tracking_url}

Thank you for shopping with us!
"""
    try:
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [order.customer_email], fail_silently=False)
    except Exception as e:
        print(f"Failed to send confirmation email: {e}")

def send_paid_coupon_email(order):
    subject = f"Your Order #{order.id} is Paid! Here is your 10% Off Coupon"
    coupon_code = f"VIP10-{order.tracking_token.hex[:6].upper()}"
    tracking_url = f"https://clothing-shop-livid.vercel.app/track?token={order.tracking_token}"
    message = f"""
Hi {order.customer_name},

Great news! Your order #{order.id} has been marked as PAID.

As a thank you, here is an exclusive 10% promo code for your next order:
Promo Code: {coupon_code}

Track your order progress here: {tracking_url}

Best regards,
Clothing Shop Team
"""
    try:
        send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [order.customer_email], fail_silently=False)
    except Exception as e:
        print(f"Failed to send coupon email: {e}")
```

- [ ] **Step 3: Hook email sending into Order creation and status update (`server/orders/views.py` or admin/signals)**

In order creation view, call `send_order_confirmation_email(order)`. In admin save or status update (or model `save()` / `admin.py`), if status changes to `'paid'`, call `send_paid_coupon_email(order)`.

- [ ] **Step 4: Create Order Tracking API endpoint (`server/orders/views.py` & `urls.py`)**

Add endpoint `/api/orders/track/?token=<uuid>` or `/api/orders/track/{token}/` that looks up order by `tracking_token` and returns order details and items.

- [ ] **Step 5: Run migrations and test**

Run: `python server/manage.py makemigrations orders; python server/manage.py migrate`
Expected: Migrations applied successfully.

- [ ] **Step 6: Commit changes**

```bash
git add server/orders/
git commit -m "feat(orders): add tracking_token, tracking API endpoint, and automated emails"
```

---

### Task 3: Frontend Wishlist, Quick View, and Recently Viewed

**Files:**
- Create: `client/context/WishlistContext.tsx`
- Create: `client/components/product/QuickViewModal.tsx`
- Create: `client/components/product/RecentlyViewed.tsx`
- Modify: `client/app/layout.tsx`
- Modify: `client/components/common/Header.tsx`
- Modify: `client/components/product/ProductsClient.tsx`
- Create: `client/app/wishlist/page.tsx`

**Interfaces:**
- Consumes: Product type, localStorage.
- Produces: Wishlist state, quick view popup, recently viewed storage & display.

- [ ] **Step 1: Create `WishlistContext.tsx`**

Provides `wishlist` state, `addToWishlist`, `removeFromWishlist`, `isInWishlist`, persisted in `localStorage`.

- [ ] **Step 2: Create Quick View Modal component**

Allows users to preview product details, sizes, colors, and add to cart from the product grid.

- [ ] **Step 3: Create Recently Viewed component & hook**

Stores last 6 viewed product IDs/slugs in `localStorage` and renders a horizontal product carousel.

- [ ] **Step 4: Create Wishlist Page (`client/app/wishlist/page.tsx`)**

Displays saved wishlist items with options to add to cart or remove.

- [ ] **Step 5: Update Header & ProductsClient**

Add wishlist badge counter to header and integrate wishlist heart icon + Quick View trigger on product cards.

- [ ] **Step 6: Commit changes**

```bash
git add client/context/ client/components/client/app/wishlist/ client/components/product/
git commit -m "feat(frontend): add wishlist context, quick view modal, recently viewed, and wishlist page"
```

---

### Task 4: Frontend Order Tracking Page & Success Page Update

**Files:**
- Create: `client/app/track/page.tsx`
- Modify: `client/app/order-confirmation/[id]/page.tsx` (or checkout success view)

**Interfaces:**
- Consumes: Order tracking API endpoint (`/api/orders/track/?token=...`).
- Produces: `/track` page and prominent tracking token display on order confirmation.

- [ ] **Step 1: Create Order Tracking Page (`client/app/track/page.tsx`)**

Provides input for tracking token and renders order status, items, totals, and delivery info.

- [ ] **Step 2: Update Order Confirmation Page**

Display tracking code with a copy-to-clipboard button and direct link to track order.

- [ ] **Step 3: Commit changes**

```bash
git add client/app/track/ client/app/order-confirmation/
git commit -m "feat(frontend): add order tracking page and update order confirmation with tracking code"
```

---

### Task 5: High-Converting Product Detail Landing Page

**Files:**
- Modify: `client/app/product/[slug]/page.tsx`
- Modify: `client/components/product/ProductDetailClient.tsx`

**Interfaces:**
- Consumes: Product data including `promo_price`, images, stock, sizes, colors.
- Produces: Marketing-optimized landing page layout with trust badges, stock urgency, social proof reviews, sticky mobile CTA bar, and FAQ accordion.

- [ ] **Step 1: Update ProductDetailClient to Landing Page layout**

Redesign `ProductDetailClient.tsx`:
- Add promo badge and strike-through price display.
- Add stock urgency banner ("🔥 Only X left in stock - Order soon!").
- Add trust badges (Fast nationwide delivery across 58 wilayas, Cash on Delivery, 100% Quality Guarantee).
- Add customer rating stars & verified testimonials.
- Add sticky mobile "Add to Cart" bottom bar.
- Add FAQ accordion addressing sizing, delivery, and returns.

- [ ] **Step 2: Track Recently Viewed on product view**

Automatically record current product in recently viewed localStorage on mount.

- [ ] **Step 3: Test build**

Run: `npm run build` (in client) or check compilation.
Expected: Clean build with no errors.

- [ ] **Step 4: Commit changes**

```bash
git add client/components/product/ProductDetailClient.tsx client/app/product/[slug]/page.tsx
git commit -m "feat(frontend): transform product detail into high-converting marketing landing page"
```
