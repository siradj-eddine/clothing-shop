from decimal import Decimal
from django.test import TestCase, override_settings
from rest_framework.test import APIClient
from orders.models import Order, OrderItem
from products.models import Product
import uuid

@override_settings(CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}}, SECURE_SSL_REDIRECT=False)
class OrderTrackingAndEmailTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.product = Product.objects.create(
            name='Tracking Tee', slug='tracking-tee', description='d',
            price=Decimal('3000.00'), stock=10, is_active=True,
        )
        self.order = Order.objects.create(
            customer_name='John Doe',
            customer_email='john@example.com',
            shipping_address='10 Algeria Street, Algiers',
            subtotal=Decimal('3000.00'),
            shipping_cost=Decimal('400.00'),
            total=Decimal('3400.00'),
            status='pending',
        )
        self.item = OrderItem.objects.create(
            order=self.order,
            product_name=self.product.name,
            product_price=self.product.price,
            quantity=1,
            size='M',
            color='Black'
        )

    def test_order_has_tracking_token(self):
        self.assertIsNotNone(self.order.tracking_token)
        self.assertIsInstance(self.order.tracking_token, uuid.UUID)

    def test_track_order_api_with_query_param(self):
        url = f"/api/orders/track/?token={self.order.tracking_token}"
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['id'], self.order.id)
        self.assertEqual(data['customer_name'], 'John Doe')
        self.assertEqual(len(data['items']), 1)
        self.assertEqual(data['items'][0]['product_name'], 'Tracking Tee')

    def test_track_order_api_with_path_param(self):
        url = f"/api/orders/track/{self.order.tracking_token}/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['id'], self.order.id)

    def test_track_order_api_invalid_token(self):
        url = f"/api/orders/track/?token={uuid.uuid4()}"
        response = self.client.get(url)
        self.assertEqual(response.status_code, 404)

    def test_track_order_api_missing_token(self):
        url = "/api/orders/track/"
        response = self.client.get(url)
        self.assertEqual(response.status_code, 404)

    def test_order_creation_generates_tracking_token(self):
        payload = {
            'customer_name': 'Jane Doe',
            'customer_email': 'jane@example.com',
            'customer_phone': '0555123456',
            'shipping_address': 'Oran, Algeria',
            'wilaya_id': 31,
            'items': [{'product_id': self.product.id, 'quantity': 1, 'size': 'L', 'color': 'White'}]
        }
        res = self.client.post('/api/orders/create/', data=payload, content_type='application/json')
        self.assertEqual(res.status_code, 201)
        created_data = res.json()
        order_id = created_data['id']
        order = Order.objects.get(id=order_id)
        self.assertIsNotNone(order.tracking_token)

        # Test tracking via token
        track_res = self.client.get(f"/api/orders/track/?token={order.tracking_token}")
        self.assertEqual(track_res.status_code, 200)
        self.assertEqual(track_res.json()['id'], order_id)
