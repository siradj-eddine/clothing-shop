"""Security smoke tests: throttling, axes lockout, CSP, and order pricing."""
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import TestCase, override_settings

from orders.models import Order
from products.models import Product

LOCMEM = {'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache', 'LOCATION': 'sec-tests'}}


@override_settings(CACHES=LOCMEM, SECURE_SSL_REDIRECT=False, AXES_ENABLED=False)
class OrderPricingTests(TestCase):
    """The server must price orders from the DB, never from the request body."""

    def setUp(self):
        cache.clear()
        self.product = Product.objects.create(
            name='Test Tee', slug='test-tee', description='d',
            price=Decimal('2500.00'), stock=10, is_active=True,
        )

    def _payload(self, **overrides):
        payload = {
            'customer_name': 'A Buyer',
            'customer_email': 'buyer@example.com',
            'customer_phone': '0555',
            'shipping_address': 'Somewhere, Algeria',
            'items': [{'product_id': self.product.id, 'quantity': 2}],
        }
        payload.update(overrides)
        return payload

    def test_client_supplied_prices_are_ignored(self):
        res = self.client.post(
            '/api/orders/create/',
            data=self._payload(
                subtotal=1, total=1, shipping_cost=0,
                items=[{
                    'product_id': self.product.id, 'quantity': 2,
                    'product_price': '1.00', 'product_name': 'Hacked Name',
                }],
            ),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 201, res.content)
        order = Order.objects.get(id=res.json()['id'])
        # 2 x 2500 = 5000, plus bounded shipping, NOT the 1.00 the client claimed.
        self.assertEqual(order.subtotal, Decimal('5000.00'))
        self.assertEqual(order.total, order.subtotal + order.shipping_cost)
        item = order.items.first()
        self.assertEqual(item.product_price, Decimal('2500.00'))
        self.assertEqual(item.product_name, 'Test Tee')

    def test_inflated_shipping_is_clamped(self):
        res = self.client.post(
            '/api/orders/create/',
            data=self._payload(shipping_cost=999999),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 201, res.content)
        order = Order.objects.get(id=res.json()['id'])
        self.assertLessEqual(order.shipping_cost, Decimal('2000'))

    def test_missing_product_id_is_rejected(self):
        res = self.client.post(
            '/api/orders/create/',
            data=self._payload(items=[{'quantity': 1, 'product_price': '1.00'}]),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 400)

    def test_inactive_product_is_rejected(self):
        self.product.is_active = False
        self.product.save(update_fields=['is_active'])
        res = self.client.post('/api/orders/create/', data=self._payload(), content_type='application/json')
        self.assertEqual(res.status_code, 400)
        self.assertEqual(Order.objects.count(), 0)


@override_settings(CACHES=LOCMEM, SECURE_SSL_REDIRECT=False, AXES_ENABLED=False)
class OrderAccessTests(TestCase):
    """Guests may read only their own order, and only with a matching email."""

    def setUp(self):
        cache.clear()
        self.order = Order.objects.create(
            customer_name='A Buyer', customer_email='buyer@example.com',
            shipping_address='x', subtotal=Decimal('100'),
            shipping_cost=Decimal('0'), total=Decimal('100'),
        )

    def test_no_email_is_404(self):
        self.assertEqual(self.client.get(f'/api/orders/{self.order.id}/').status_code, 404)

    def test_wrong_email_is_404(self):
        res = self.client.get(f'/api/orders/{self.order.id}/?email=attacker@evil.com')
        self.assertEqual(res.status_code, 404)

    def test_matching_email_succeeds(self):
        res = self.client.get(f'/api/orders/{self.order.id}/?email=BUYER@example.com')
        self.assertEqual(res.status_code, 200, res.content)
        self.assertEqual(res.json()['id'], self.order.id)

    def test_guest_cannot_modify_order(self):
        for method in (self.client.patch, self.client.delete):
            res = method(f'/api/orders/{self.order.id}/', data={'status': 'paid'}, content_type='application/json')
            self.assertIn(res.status_code, (401, 403), f'{method} -> {res.status_code}')
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'pending')

    def test_staff_can_read_without_email(self):
        # The admin frontend authenticates with JWT Bearer tokens, which is the
        # only authentication class DRF is configured with.
        from rest_framework_simplejwt.tokens import AccessToken
        staff = get_user_model().objects.create_superuser('staff1', 's@x.com', 'StrongPass123!')
        token = str(AccessToken.for_user(staff))
        res = self.client.get(
            f'/api/orders/{self.order.id}/', HTTP_AUTHORIZATION=f'Bearer {token}'
        )
        self.assertEqual(res.status_code, 200, res.content)


@override_settings(CACHES=LOCMEM, SECURE_SSL_REDIRECT=False, AXES_ENABLED=False)
class ThrottleTests(TestCase):
    def setUp(self):
        cache.clear()

    def test_contact_endpoint_throttles(self):
        payload = {'name': 'n', 'email': 'a@b.com', 'subject': 's', 'message': 'm'}
        codes = [
            self.client.post('/api/contact/', data=payload, content_type='application/json').status_code
            for _ in range(8)
        ]
        self.assertIn(429, codes, f'expected a 429 among {codes}')

    def test_login_endpoint_throttles(self):
        codes = [
            self.client.post(
                '/api/token/', data={'username': 'nobody', 'password': 'x'}, content_type='application/json'
            ).status_code
            for _ in range(14)
        ]
        self.assertIn(429, codes, f'expected a 429 among {codes}')


@override_settings(CACHES=LOCMEM, SECURE_SSL_REDIRECT=False)
class SecurityHeaderTests(TestCase):
    def setUp(self):
        cache.clear()

    def test_csp_header_is_present(self):
        res = self.client.get('/api/products/')
        self.assertIn('Content-Security-Policy', res.headers)
        self.assertIn("default-src 'self'", res.headers['Content-Security-Policy'])


@override_settings(CACHES=LOCMEM, SECURE_SSL_REDIRECT=False, AXES_ENABLED=True)
class AxesLockoutTests(TestCase):
    """Repeated bad logins must lock the source out, on both admin and API."""

    def setUp(self):
        cache.clear()
        get_user_model().objects.create_superuser('admin2', 'a@x.com', 'StrongPass123!')

    def _attempts(self):
        from django.conf import settings
        return int(settings.AXES_FAILURE_LIMIT) + 1

    def test_admin_lockout_after_repeated_failures(self):
        for _ in range(self._attempts()):
            self.client.post('/admin/login/', {'username': 'admin2', 'password': 'WRONG'})
        res = self.client.post('/admin/login/', {'username': 'admin2', 'password': 'StrongPass123!'})
        self.assertNotEqual(res.status_code, 302, 'correct password should NOT log in while locked out')

    def test_valid_jwt_login_still_works_with_axes_enabled(self):
        # Axes needs the `request` object; regression guard so enabling axes
        # cannot silently break admin API login.
        res = self.client.post(
            '/api/token/',
            data={'username': 'admin2', 'password': 'StrongPass123!'},
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 200, res.content)
        self.assertIn('access', res.json())

    def test_api_login_locks_out_after_repeated_failures(self):
        for _ in range(self._attempts()):
            self.client.post(
                '/api/token/',
                data={'username': 'admin2', 'password': 'WRONG'},
                content_type='application/json',
            )
        res = self.client.post(
            '/api/token/',
            data={'username': 'admin2', 'password': 'StrongPass123!'},
            content_type='application/json',
        )
        self.assertNotEqual(res.status_code, 200, 'should stay locked out')
