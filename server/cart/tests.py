from decimal import Decimal
from django.test import TestCase, override_settings
from django.core.cache import cache
from rest_framework.test import APIClient
from products.models import Product, Category
from cart.models import Cart, CartItem

LOCMEM = {'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache', 'LOCATION': 'cart-tests'}}

@override_settings(CACHES=LOCMEM, SECURE_SSL_REDIRECT=False, AXES_ENABLED=False)
class CartAPITests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.cat = Category.objects.create(name='Shirts', slug='shirts')
        self.product = Product.objects.create(
            name='Oxford Shirt',
            slug='oxford-shirt',
            description='Classic shirt',
            price=Decimal('3500.00'),
            category=self.cat,
            stock=5,
            sizes=['M', 'L'],
            colors=['White', 'Blue'],
            is_active=True,
        )

    def test_add_update_and_remove_cart_item(self):
        # 1. Add to cart
        add_res = self.client.post('/api/cart/add/', {
            'product_id': self.product.id,
            'quantity': 2,
            'size': 'M',
            'color': 'White',
        }, format='json')
        self.assertEqual(add_res.status_code, 200)
        self.assertEqual(len(add_res.data['items']), 1)
        item_id = add_res.data['items'][0]['id']
        self.assertEqual(add_res.data['items'][0]['quantity'], 2)
        self.assertEqual(add_res.data['total_items'], 2)

        # 2. Update quantity to 4 (within stock)
        update_res = self.client.put(f'/api/cart/update/{item_id}/', {'quantity': 4}, format='json')
        self.assertEqual(update_res.status_code, 200)
        self.assertEqual(update_res.data['items'][0]['quantity'], 4)
        self.assertEqual(update_res.data['total_items'], 4)

        # 3. Update quantity beyond stock (stock is 5, requested 10 -> 400 Bad Request)
        over_stock_res = self.client.put(f'/api/cart/update/{item_id}/', {'quantity': 10}, format='json')
        self.assertEqual(over_stock_res.status_code, 400)
        self.assertIn('error', over_stock_res.data)

        # 4. Remove item from cart
        remove_res = self.client.delete(f'/api/cart/remove/{item_id}/')
        self.assertEqual(remove_res.status_code, 200)
        self.assertEqual(len(remove_res.data['items']), 0)
        self.assertEqual(remove_res.data['total_items'], 0)

    def test_update_quantity_to_zero_removes_item(self):
        # Add to cart
        add_res = self.client.post('/api/cart/add/', {
            'product_id': self.product.id,
            'quantity': 1,
            'size': 'L',
            'color': 'Blue',
        }, format='json')
        self.assertEqual(add_res.status_code, 200)
        item_id = add_res.data['items'][0]['id']

        # Update to 0
        update_res = self.client.put(f'/api/cart/update/{item_id}/', {'quantity': 0}, format='json')
        self.assertEqual(update_res.status_code, 200)
        self.assertEqual(len(update_res.data['items']), 0)
