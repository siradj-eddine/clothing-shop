"""
Management command to seed the database with sample products for SEO testing.
Usage: python manage.py seed_products
"""
import os
import requests
from django.core.management.base import BaseCommand
from django.core.files.base import ContentFile
from products.models import Category, Product, ProductImage


CATEGORIES = [
    {'name': 'T-Shirts', 'slug': 't-shirts'},
    {'name': 'Jeans', 'slug': 'jeans'},
    {'name': 'Jackets', 'slug': 'jackets'},
    {'name': 'Hoodies', 'slug': 'hoodies'},
    {'name': 'Shoes', 'slug': 'shoes'},
    {'name': 'Accessories', 'slug': 'accessories'},
]

# (name, slug, category_slug, price, description, sizes, colors, image_url)
PRODUCTS = [
    # T-Shirts
    {
        'name': 'Classic White Cotton T-Shirt',
        'slug': 'classic-white-cotton-tshirt',
        'category': 't-shirts',
        'price': 2500,
        'description': 'Premium 100% cotton t-shirt with a relaxed fit. Perfect for everyday wear in Algeria\'s climate. Breathable fabric, reinforced stitching, and a classic crew neck design that pairs with any outfit.',
        'sizes': ['S', 'M', 'L', 'XL', 'XXL'],
        'colors': ['White', 'Black', 'Gray'],
        'image': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
    },
    {
        'name': 'Premium Black Crew Neck Tee',
        'slug': 'premium-black-crew-neck-tee',
        'category': 't-shirts',
        'price': 2800,
        'description': 'Slim-fit black t-shirt made from premium combed cotton. Soft hand-feel, pre-shrunk fabric, and tag-free label for all-day comfort. A wardrobe essential for the modern Algerian man.',
        'sizes': ['S', 'M', 'L', 'XL'],
        'colors': ['Black', 'Navy', 'Charcoal'],
        'image': 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80',
    },
    {
        'name': 'Striped Casual T-Shirt',
        'slug': 'striped-casual-tshirt',
        'category': 't-shirts',
        'price': 3200,
        'description': 'Stylish striped t-shirt with horizontal navy and white stripes. Made from soft jersey cotton, perfect for weekend outings or casual Friday at the office. Holds its shape wash after wash.',
        'sizes': ['M', 'L', 'XL'],
        'colors': ['Navy/White', 'Black/White'],
        'image': 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80',
    },

    # Jeans
    {
        'name': 'Slim Fit Blue Jeans',
        'slug': 'slim-fit-blue-jeans',
        'category': 'jeans',
        'price': 5500,
        'description': 'Modern slim fit jeans in classic indigo wash. Stretch denim for comfort, 5-pocket styling, and a mid-rise waist. Perfect for casual and semi-formal occasions in Constantine and beyond.',
        'sizes': ['30', '32', '34', '36', '38'],
        'colors': ['Indigo Blue', 'Dark Blue'],
        'image': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80',
    },
    {
        'name': 'Classic Straight Leg Jeans',
        'slug': 'classic-straight-leg-jeans',
        'category': 'jeans',
        'price': 4900,
        'description': 'Timeless straight leg jeans with a relaxed fit through the hip and thigh. Made from durable 100% cotton denim, built to last. A versatile staple for any wardrobe.',
        'sizes': ['30', '32', '34', '36', '38', '40'],
        'colors': ['Blue', 'Black'],
        'image': 'https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=800&q=80',
    },
    {
        'name': 'Distressed Skinny Jeans',
        'slug': 'distressed-skinny-jeans',
        'category': 'jeans',
        'price': 6200,
        'description': 'Trendy skinny jeans with subtle distressing for a modern edge. Stretch fabric for all-day comfort, reinforced knees, and a sleek silhouette. Pairs perfectly with boots or sneakers.',
        'sizes': ['28', '30', '32', '34', '36'],
        'colors': ['Light Wash', 'Black'],
        'image': 'https://images.unsplash.com/photo-1604176354204-9268737828e4?w=800&q=80',
    },

    # Jackets
    {
        'name': 'Leather Bomber Jacket',
        'slug': 'leather-bomber-jacket',
        'category': 'jackets',
        'price': 12500,
        'description': 'Premium genuine leather bomber jacket with ribbed cuffs and hem. Lined interior for warmth during Algeria\'s cooler months. A timeless investment piece that gets better with age.',
        'sizes': ['M', 'L', 'XL', 'XXL'],
        'colors': ['Black', 'Brown'],
        'image': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80',
    },
    {
        'name': 'Denim Trucker Jacket',
        'slug': 'denim-trucker-jacket',
        'category': 'jackets',
        'price': 5800,
        'description': 'Classic denim trucker jacket in medium wash. Button-front closure, chest pockets, and a relaxed fit. Perfect for layering in spring and fall. Made from 100% cotton denim.',
        'sizes': ['S', 'M', 'L', 'XL'],
        'colors': ['Blue', 'Black'],
        'image': 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80',
    },
    {
        'name': 'Windbreaker Sport Jacket',
        'slug': 'windbreaker-sport-jacket',
        'category': 'jackets',
        'price': 4900,
        'description': 'Lightweight windbreaker jacket with water-resistant fabric. Perfect for outdoor activities, travel, and unpredictable weather. Features zip pockets and adjustable hood.',
        'sizes': ['M', 'L', 'XL', 'XXL'],
        'colors': ['Black', 'Navy', 'Olive'],
        'image': 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80',
    },

    # Hoodies
    {
        'name': 'Pullover Fleece Hoodie',
        'slug': 'pullover-fleece-hoodie',
        'category': 'hoodies',
        'price': 4500,
        'description': 'Cozy pullover hoodie in soft fleece fabric. Features a kangaroo pocket, drawstring hood, and ribbed cuffs. Perfect for cool Algerian evenings or lazy weekends.',
        'sizes': ['S', 'M', 'L', 'XL', 'XXL'],
        'colors': ['Gray', 'Black', 'Navy'],
        'image': 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80',
    },
    {
        'name': 'Zip-Up Athletic Hoodie',
        'slug': 'zip-up-athletic-hoodie',
        'category': 'hoodies',
        'price': 5200,
        'description': 'Athletic zip-up hoodie with moisture-wicking fabric. Full zip front, side pockets, and thumbholes for a secure fit during workouts. Stylish enough for everyday wear.',
        'sizes': ['M', 'L', 'XL'],
        'colors': ['Black', 'Charcoal', 'Olive'],
        'image': 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&q=80',
    },

    # Shoes
    {
        'name': 'Classic White Sneakers',
        'slug': 'classic-white-sneakers',
        'category': 'shoes',
        'price': 7500,
        'description': 'Minimalist white leather sneakers with a clean silhouette. Cushioned insole for all-day comfort, durable rubber outsole. Versatile enough to pair with jeans, chinos, or shorts.',
        'sizes': ['40', '41', '42', '43', '44', '45'],
        'colors': ['White', 'White/Navy'],
        'image': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
    },
    {
        'name': 'Leather Casual Boots',
        'slug': 'leather-casual-boots',
        'category': 'shoes',
        'price': 9800,
        'description': 'Genuine leather lace-up boots with a rugged sole. Perfect for cold Algerian winters or outdoor adventures. Hand-finished with antique brass hardware.',
        'sizes': ['40', '41', '42', '43', '44', '45'],
        'colors': ['Brown', 'Black'],
        'image': 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=800&q=80',
    },

    # Accessories
    {
        'name': 'Leather Strap Watch',
        'slug': 'leather-strap-watch',
        'category': 'accessories',
        'price': 8500,
        'description': 'Classic minimalist watch with genuine leather strap and Japanese quartz movement. Water-resistant to 30m. A sophisticated accessory for the modern professional.',
        'sizes': ['One Size'],
        'colors': ['Brown/White', 'Black/Black'],
        'image': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
    },
    {
        'name': 'Canvas Leather Belt',
        'slug': 'canvas-leather-belt',
        'category': 'accessories',
        'price': 2900,
        'description': 'Durable leather belt with brushed silver buckle. 35mm width fits standard belt loops. Available in classic brown and black to complement any outfit.',
        'sizes': ['85', '90', '95', '100', '105'],
        'colors': ['Brown', 'Black'],
        'image': 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=800&q=80',
    },
]


def download_image(url, timeout=30):
    """Download image and return ContentFile."""
    try:
        r = requests.get(url, timeout=timeout)
        r.raise_for_status()
        return ContentFile(r.content)
    except Exception as e:
        print(f"  Failed to download {url}: {e}")
        return None


class Command(BaseCommand):
    help = 'Seed database with sample categories and products for SEO testing'

    def add_arguments(self, parser):
        parser.add_argument(
            '--skip-images',
            action='store_true',
            help='Skip downloading product images',
        )

    def handle(self, *args, **options):
        self.stdout.write('Seeding categories...')
        category_map = {}
        for cat_data in CATEGORIES:
            cat, created = Category.objects.get_or_create(
                slug=cat_data['slug'],
                defaults={'name': cat_data['name']},
            )
            category_map[cat_data['slug']] = cat
            status = 'created' if created else 'exists'
            self.stdout.write(f"  {cat.name}: {status}")

        self.stdout.write(f'\nSeeding {len(PRODUCTS)} products...')
        for prod_data in PRODUCTS:
            cat = category_map.get(prod_data['category'])
            prod, created = Product.objects.get_or_create(
                slug=prod_data['slug'],
                defaults={
                    'name': prod_data['name'],
                    'description': prod_data['description'],
                    'price': prod_data['price'],
                    'category': cat,
                    'stock': 50,
                    'sizes': prod_data['sizes'],
                    'colors': prod_data['colors'],
                    'is_active': True,
                },
            )
            status = 'created' if created else 'exists'
            self.stdout.write(f"  {prod.name}: {status}")

            # Download main image for new products
            if created and not options['skip_images'] and not prod.images.exists():
                image_content = download_image(prod_data['image'])
                if image_content:
                    img = ProductImage(
                        product=prod,
                        is_main=True,
                        sort_order=0,
                    )
                    img.image.save(
                        f"{prod_data['slug']}.jpg",
                        image_content,
                        save=True,
                    )
                    self.stdout.write(f"    image saved")
                else:
                    self.stdout.write(f"    image skipped (download failed)")

        self.stdout.write(self.style.SUCCESS('\nSeeding complete!'))
        self.stdout.write(f"  Total products: {Product.objects.count()}")
        self.stdout.write(f"  Total categories: {Category.objects.count()}")
        self.stdout.write(f"  Active products: {Product.objects.filter(is_active=True).count()}")
