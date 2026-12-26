from decimal import Decimal
from django.test import TestCase, override_settings
from django.core.cache import cache
from rest_framework.test import APIClient
from .models import Product, Category

LOCMEM = {'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache', 'LOCATION': 'prod-tests'}}

@override_settings(CACHES=LOCMEM, SECURE_SSL_REDIRECT=False, AXES_ENABLED=False)
class ProductFilterTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.cat_tshirt = Category.objects.create(name='T-Shirts', slug='t-shirts')
        self.cat_jackets = Category.objects.create(name='Jackets', slug='jackets')

        self.p1 = Product.objects.create(
            name='Graphic Tee',
            slug='graphic-tee',
            description='Cool tee',
            price=Decimal('2500.00'),
            category=self.cat_tshirt,
            stock=15,
            sizes=['S', 'M', 'L'],
            colors=['Black', 'White'],
            is_active=True,
        )
        self.p2 = Product.objects.create(
            name='Winter Jacket',
            slug='winter-jacket',
            description='Warm jacket',
            price=Decimal('12000.00'),
            category=self.cat_jackets,
            stock=3,
            sizes=['M', 'XL'],
            colors=['Navy', 'Black'],
            is_active=True,
        )
        self.p3 = Product.objects.create(
            name='Out of Stock Tee',
            slug='out-of-stock-tee',
            description='Sold out',
            price=Decimal('1500.00'),
            category=self.cat_tshirt,
            stock=0,
            sizes=['S'],
            colors=['Red'],
            is_active=True,
        )

    def test_filter_by_category(self):
        res = self.client.get('/api/products/?category__slug=t-shirts')
        self.assertEqual(res.status_code, 200)
        names = [item['name'] for item in res.data['results']]
        self.assertIn('Graphic Tee', names)
        self.assertIn('Out of Stock Tee', names)
        self.assertNotIn('Winter Jacket', names)

    def test_filter_by_size(self):
        res = self.client.get('/api/products/?size=XL')
        self.assertEqual(res.status_code, 200)
        names = [item['name'] for item in res.data['results']]
        self.assertIn('Winter Jacket', names)
        self.assertNotIn('Graphic Tee', names)

    def test_filter_by_color(self):
        res = self.client.get('/api/products/?color=Navy')
        self.assertEqual(res.status_code, 200)
        names = [item['name'] for item in res.data['results']]
        self.assertIn('Winter Jacket', names)
        self.assertNotIn('Graphic Tee', names)

    def test_filter_by_price_max(self):
        res = self.client.get('/api/products/?max_price=5000')
        self.assertEqual(res.status_code, 200)
        names = [item['name'] for item in res.data['results']]
        self.assertIn('Graphic Tee', names)
        self.assertNotIn('Winter Jacket', names)

    def test_filter_in_stock(self):
        res = self.client.get('/api/products/?in_stock=true')
        self.assertEqual(res.status_code, 200)
        names = [item['name'] for item in res.data['results']]
        self.assertIn('Graphic Tee', names)
        self.assertIn('Winter Jacket', names)
        self.assertNotIn('Out of Stock Tee', names)

    def test_promo_price_field_and_serialization(self):
        promo_product = Product.objects.create(
            name='Promo Tee',
            slug='promo-tee',
            description='On sale',
            price=Decimal('3000.00'),
            promo_price=Decimal('2200.00'),
            category=self.cat_tshirt,
            stock=10,
            is_active=True,
        )
        res = self.client.get(f'/api/products/')
        self.assertEqual(res.status_code, 200)
        found = False
        for item in res.data['results']:
            if item['slug'] == 'promo-tee':
                found = True
                self.assertEqual(Decimal(str(item['price'])), Decimal('3000.00'))
                self.assertEqual(Decimal(str(item['promo_price'])), Decimal('2200.00'))
        self.assertTrue(found)

    def test_promo_price_validation(self):
        from django.core.exceptions import ValidationError
        with self.assertRaises(ValidationError):
            p = Product(
                name='Invalid Promo',
                slug='invalid-promo',
                description='Invalid',
                price=Decimal('2000.00'),
                promo_price=Decimal('2500.00'), # Higher than price
                category=self.cat_tshirt,
                stock=5,
            )
            p.full_clean()
