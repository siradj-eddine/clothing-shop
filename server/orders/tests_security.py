"""Security smoke tests: throttling, axes lockout, CSP, and order pricing.

Run with the test settings so nothing touches the production database:
    python manage.py test orders.tests_security --settings=brain.test_settings
"""
import re
from decimal import Decimal
from pathlib import Path
from unittest import mock

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.throttling import SimpleRateThrottle

from orders.models import Order
from orders.shipping import (
    DEFAULT_SHIPPING_COST,
    FREE_SHIPPING_THRESHOLD,
    WILAYA_SHIPPING,
    find_wilaya_id_in_address,
    resolve_shipping_cost,
)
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
        # 2 x 2500 = 5000 from the DB, NOT the 1.00 the client claimed.
        self.assertEqual(order.subtotal, Decimal('5000.00'))
        self.assertEqual(order.total, order.subtotal + order.shipping_cost)
        item = order.items.first()
        self.assertEqual(item.product_price, Decimal('2500.00'))
        self.assertEqual(item.product_name, 'Test Tee')

    def test_client_supplied_shipping_is_ignored(self):
        """A tampered shipping_cost must not reach the order at all."""
        res = self.client.post(
            '/api/orders/create/',
            data=self._payload(shipping_cost=999999, wilaya_id=16),  # Algiers -> 400
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 201, res.content)
        order = Order.objects.get(id=res.json()['id'])
        self.assertEqual(order.shipping_cost, Decimal('400'))
        self.assertEqual(order.total, order.subtotal + Decimal('400'))

    def test_negative_shipping_is_ignored(self):
        res = self.client.post(
            '/api/orders/create/',
            data=self._payload(shipping_cost=-5000, wilaya_id=11),  # Tamanrasset -> 1500
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(Order.objects.get(id=res.json()['id']).shipping_cost, Decimal('1500'))

    def test_unknown_wilaya_id_falls_back_to_address_then_default(self):
        res = self.client.post(
            '/api/orders/create/',
            data=self._payload(wilaya_id=9999, shipping_address='12 Rue X, Oran, Algeria'),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 201, res.content)
        # Oran is 500; resolved from the address because the id was bogus.
        self.assertEqual(Order.objects.get(id=res.json()['id']).shipping_cost, Decimal('500'))

    def test_legacy_client_without_wilaya_id_still_priced_from_table(self):
        """Old bundles only send the formatted address; pricing must still hold."""
        res = self.client.post(
            '/api/orders/create/',
            data=self._payload(shipping_cost=0, shipping_address='5 Rue Y, Béjaïa, Algeria'),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(Order.objects.get(id=res.json()['id']).shipping_cost, Decimal('500'))

    def test_unresolvable_address_uses_default_shipping(self):
        res = self.client.post('/api/orders/create/', data=self._payload(), content_type='application/json')
        self.assertEqual(res.status_code, 201, res.content)
        self.assertEqual(
            Order.objects.get(id=res.json()['id']).shipping_cost, DEFAULT_SHIPPING_COST
        )

    def test_free_shipping_above_threshold_ignores_wilaya(self):
        # 4 x 2500 = 10000 -> free, even for the most expensive wilaya.
        res = self.client.post(
            '/api/orders/create/',
            data=self._payload(
                wilaya_id=54,  # In Guezzam, the priciest rate
                items=[{'product_id': self.product.id, 'quantity': 4}],
            ),
            content_type='application/json',
        )
        self.assertEqual(res.status_code, 201, res.content)
        order = Order.objects.get(id=res.json()['id'])
        self.assertEqual(order.subtotal, FREE_SHIPPING_THRESHOLD)
        self.assertEqual(order.shipping_cost, Decimal('0'))
        self.assertEqual(order.total, order.subtotal)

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


class ShippingTableTests(TestCase):
    """orders/shipping.py must stay in sync with the storefront table."""

    # Names containing an apostrophe are double-quoted in the TS source
    # ("M'Sila"), so match either quote style via a backreference.
    WILAYA_RE = re.compile(
        r"""\{\s*id:\s*(\d+),\s*name:\s*(['"])(.*?)\2.*?shipping_cost:\s*(\d+)""", re.S
    )

    def _frontend_table(self):
        path = Path(settings.BASE_DIR).parent / 'client' / 'lib' / 'wilayas.ts'
        if not path.exists():  # server deployed without the client checkout
            self.skipTest(f'{path} not present')
        source = path.read_text(encoding='utf-8')
        return {
            int(wid): (name, Decimal(cost))
            for wid, _quote, name, cost in self.WILAYA_RE.findall(source)
        }

    def test_backend_table_matches_frontend(self):
        frontend = self._frontend_table()
        self.assertEqual(len(frontend), 58, 'unexpected wilaya count in wilayas.ts')
        self.assertEqual(
            WILAYA_SHIPPING, frontend,
            'server/orders/shipping.py has drifted from client/lib/wilayas.ts',
        )

    def test_default_matches_frontend_fallback(self):
        """DEFAULT_SHIPPING_COST mirrors `wilaya?.shipping_cost || 600`."""
        path = Path(settings.BASE_DIR).parent / 'client' / 'lib' / 'wilayas.ts'
        if not path.exists():
            self.skipTest('client not present')
        match = re.search(r'shipping_cost\s*\|\|\s*(\d+)', path.read_text(encoding='utf-8'))
        self.assertIsNotNone(match, 'could not find the getShippingCost fallback')
        self.assertEqual(Decimal(match.group(1)), DEFAULT_SHIPPING_COST)

    def test_address_lookup_prefers_the_longest_name(self):
        # "Bordj Bou Arréridj" must not be shortened to another Bordj wilaya.
        self.assertEqual(find_wilaya_id_in_address('Cité 5, Bordj Bou Arreridj, Algeria'), 34)
        self.assertEqual(find_wilaya_id_in_address('Bordj Badji Mokhtar, Algeria'), 50)

    def test_address_lookup_ignores_accents_and_case(self):
        self.assertEqual(find_wilaya_id_in_address('rue 1, BEJAIA, algeria'), 6)
        self.assertEqual(find_wilaya_id_in_address('rue 1, Béjaïa, Algeria'), 6)

    def test_address_lookup_returns_none_when_unknown(self):
        self.assertIsNone(find_wilaya_id_in_address('Nowhere, Atlantis'))
        self.assertIsNone(find_wilaya_id_in_address(''))
        self.assertIsNone(find_wilaya_id_in_address(None))

    def test_resolve_rejects_junk_wilaya_ids(self):
        for junk in ('abc', None, -1, 0, 59, 1.5, [], {}):
            cost, resolved = resolve_shipping_cost(Decimal('100'), wilaya_id=junk)
            self.assertEqual(cost, DEFAULT_SHIPPING_COST, f'junk id {junk!r}')
            self.assertIsNone(resolved, f'junk id {junk!r}')

    def test_resolve_never_exceeds_the_table_maximum(self):
        highest = max(cost for _name, cost in WILAYA_SHIPPING.values())
        for wid in WILAYA_SHIPPING:
            cost, resolved = resolve_shipping_cost(Decimal('100'), wilaya_id=wid)
            self.assertEqual(resolved, wid)
            self.assertLessEqual(cost, highest)
            self.assertGreaterEqual(cost, Decimal('0'))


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

    @staticmethod
    def _frozen_clock():
        """Pin the throttle clock.

        DRF uses a sliding window, so on a slow run (requests can take hundreds
        of ms each) the early hits age out of a '10/min' window before the limit
        is reached, and the test would pass or fail depending on machine speed.
        """
        return mock.patch.object(SimpleRateThrottle, 'timer', staticmethod(lambda: 1_000_000.0))

    def test_contact_endpoint_throttles(self):
        payload = {'name': 'n', 'email': 'a@b.com', 'subject': 's', 'message': 'm'}
        with self._frozen_clock():
            codes = [
                self.client.post('/api/contact/', data=payload, content_type='application/json').status_code
                for _ in range(8)
            ]
        self.assertIn(429, codes, f'expected a 429 among {codes}')

    def test_login_endpoint_throttles(self):
        with self._frozen_clock():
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
