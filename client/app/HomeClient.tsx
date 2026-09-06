'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface HomeClientProps {
  initialProducts: Product[];
}

export default function Home({ initialProducts }: HomeClientProps) {
  const { t } = useTranslation();
  const { addToCart } = useCart();
  const featuredProducts = initialProducts;
  const [addingId, setAddingId] = useState<number | null>(null);

  const formatDA = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '0 DZD' : `${Math.round(num).toLocaleString()} DZD`;
  };

  const handleQuickAdd = async (product: Product) => {
    if (product.stock === 0) return;
    setAddingId(product.id);
    try {
      await addToCart(product.id, 1);
      toast.success('Added to cart!');
    } catch (error) {
      toast.error('Failed to add to cart');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative w-full min-h-[600px] md:min-h-[700px] flex items-center justify-center overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900" />

        {/* Decorative pattern */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />

        {/* Decorative blobs */}
        <div className="absolute -top-20 -right-20 w-72 h-72 md:w-96 md:h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 md:w-96 md:h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />

        <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl mx-auto py-16 md:py-20">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md text-white text-xs md:text-sm font-semibold rounded-full mb-6 border border-white/20">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            New Collection 2026
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-tight tracking-tight">
            {t('hero.title') || 'Elevate Your Style'}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-blue-100 mb-10 max-w-2xl mx-auto leading-relaxed">
            {t('hero.subtitle') ||
              'Premium menswear crafted with unmatched quality. Modern designs for the contemporary man.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/product"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-blue-900 font-bold rounded-full hover:bg-gray-100 hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-white/20"
            >
              {t('hero.button') || 'Shop Collection'}
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-md text-white font-semibold rounded-full border-2 border-white/30 hover:bg-white/20 transition-all duration-300"
            >
              Our Story
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 md:gap-8 mt-12 md:mt-16 max-w-2xl mx-auto">
            <div className="text-center">
              <div className="text-2xl md:text-4xl font-extrabold text-white">58</div>
              <div className="text-xs md:text-sm text-blue-200 mt-1">Wilayas Delivered</div>
            </div>
            <div className="text-center border-x border-white/20">
              <div className="text-2xl md:text-4xl font-extrabold text-white">10K+</div>
              <div className="text-xs md:text-sm text-blue-200 mt-1">Happy Customers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-4xl font-extrabold text-white">24h</div>
              <div className="text-xs md:text-sm text-blue-200 mt-1">Fast Delivery</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 md:py-20 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 md:mb-12 gap-4">
          <div>
            <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-600 mb-2">
              Best Sellers
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-gray-900 leading-tight">
              {t('homepage.featuredProducts') || 'Featured Products'}
            </h2>
          </div>
          <Link
            href="/product"
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-full font-semibold text-sm hover:bg-gray-800 transition-colors group"
          >
            {t('homepage.viewAll') || 'View All'}
            <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="text-center py-16">
            <span className="material-symbols-outlined text-6xl text-gray-300 mb-4 block">
              shopping_bag
            </span>
            <p className="text-gray-500">No products available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {featuredProducts.map((product, index) => (
              <div
                key={product.id}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-gray-100"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Link
                  href={`/product/${product.slug}`}
                  className="block relative aspect-[3/4] overflow-hidden bg-gray-100"
                >
                  {product.main_image_url ? (
                    <Image
                      src={product.main_image_url}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-700"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <span className="material-symbols-outlined text-5xl">
                        image_not_supported
                      </span>
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1.5">
                    {product.stock === 0 ? (
                      <span className="bg-red-500 text-white text-[10px] sm:text-xs px-2 py-1 rounded-full font-bold shadow-md">
                        {t('products.soldOut') || 'Sold Out'}
                      </span>
                    ) : product.stock < 10 ? (
                      <span className="bg-orange-500 text-white text-[10px] sm:text-xs px-2 py-1 rounded-full font-bold shadow-md animate-pulse">
                        {t('products.lowStock') || 'Low Stock'}
                      </span>
                    ) : null}
                  </div>

                  {/* Quick add overlay */}
                  {product.stock > 0 && (
                    <div className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 translate-y-0 sm:translate-y-2 sm:group-hover:translate-y-0 transition-all duration-300">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleQuickAdd(product);
                        }}
                        disabled={addingId === product.id}
                        className="w-full py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-1.5 bg-white/95 backdrop-blur-md text-gray-900 hover:bg-primary hover:text-white active:scale-95 transition-all"
                      >
                        {addingId === product.id ? (
                          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[16px] sm:text-[18px]">
                              shopping_bag
                            </span>
                            <span className="hidden sm:inline">Quick Add</span>
                            <span className="sm:hidden">Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </Link>

                <div className="p-3 sm:p-4">
                  <Link href={`/product/${product.slug}`}>
                    <h3 className="font-bold text-gray-900 mb-1 hover:text-blue-600 transition-colors line-clamp-1 text-sm sm:text-base">
                      {product.name}
                    </h3>
                  </Link>
                  {product.category_name && (
                    <p className="text-[11px] sm:text-xs text-gray-500 mb-2 uppercase tracking-wider font-medium">
                      {product.category_name}
                    </p>
                  )}
                  <div className="flex justify-between items-center mt-2 sm:mt-3">
                    <span className="text-base sm:text-lg font-extrabold text-blue-600">
                      {formatDA(product.price)}
                    </span>
                    <button
                      onClick={() => handleQuickAdd(product)}
                      disabled={product.stock === 0 || addingId === product.id}
                      className={`sm:hidden p-2 rounded-full transition-all ${
                        product.stock === 0
                          ? 'bg-gray-100 text-gray-400'
                          : 'bg-blue-600 text-white active:scale-95'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">add</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-8 sm:hidden">
          <Link
            href="/product"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-full font-semibold text-sm"
          >
            {t('homepage.viewAll') || 'View All Products'}
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 md:mb-14">
            <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-600 mb-2">
              Why Choose Us
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-gray-900">
              The Brothers Shop Promise
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-xl transition-shadow border border-gray-100">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 md:mb-5 shadow-lg shadow-blue-500/30">
                <span className="material-symbols-outlined text-white text-[28px] md:text-[32px]">
                  local_shipping
                </span>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Fast Delivery</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                Free shipping on orders over 10,000 DZD. Delivered to all 58 wilayas within 24-72h.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-xl transition-shadow border border-gray-100">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center mb-4 md:mb-5 shadow-lg shadow-emerald-500/30">
                <span className="material-symbols-outlined text-white text-[28px] md:text-[32px]">
                  verified
                </span>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Premium Quality</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                100% authentic menswear crafted with the finest materials for lasting durability.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-xl transition-shadow border border-gray-100 sm:col-span-2 md:col-span-1">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-4 md:mb-5 shadow-lg shadow-purple-500/30">
                <span className="material-symbols-outlined text-white text-[28px] md:text-[32px]">
                  cached
                </span>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Easy Returns</h3>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                30-day hassle-free exchange policy. Shop with complete confidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section — keyword-rich internal links to product pages */}
      <section className="py-12 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 md:mb-14">
            <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-600 mb-2">
              Shop by Category
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-gray-900">Find Your Style</h2>
            <p className="text-sm md:text-base text-gray-600 mt-3 max-w-2xl mx-auto">
              Browse our curated collection of premium men&apos;s clothing, organized by category.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {[
              {
                slug: 't-shirts',
                title: 'T-Shirts',
                description: 'Premium cotton tees',
                image: '/categories/t-shirts.jpg',
              },
              {
                slug: 'jeans',
                title: 'Jeans',
                description: 'Slim and classic fit',
                image: '/categories/jeans.jpg',
              },
              {
                slug: 'jackets',
                title: 'Jackets',
                description: 'Leather and bomber',
                image: '/categories/jackets.jpg',
              },
              {
                slug: 'hoodies',
                title: 'Hoodies',
                description: 'Cozy and stylish',
                image: '/categories/hoodies.jpg',
              },
              {
                slug: 'shoes',
                title: 'Shoes',
                description: 'Sneakers and boots',
                image: '/categories/shoes.jpg',
              },
              {
                slug: 'accessories',
                title: 'Accessories',
                description: 'Watches, belts and more',
                image: '/categories/accessories.jpg',
              },
            ].map((cat) => (
              <Link
                key={cat.slug}
                href={`/product?category=${cat.slug}`}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100"
              >
                <Image
                  src={cat.image}
                  alt={`${cat.title} - Brothers Shop Algeria`}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 text-white">
                  <h3 className="text-lg md:text-2xl font-extrabold mb-1">{cat.title}</h3>
                  <p className="text-xs md:text-sm text-gray-200">{cat.description}</p>
                </div>
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="material-symbols-outlined text-gray-900 text-lg">
                    arrow_forward
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Reviews Section — social proof + Review rich snippet */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 md:mb-14">
            <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-600 mb-2">
              Customer Reviews
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-gray-900">
              What Our Customers Say
            </h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <span key={s} className="material-symbols-outlined text-yellow-400 text-2xl">
                    star
                  </span>
                ))}
              </div>
              <span className="text-sm md:text-base font-bold text-gray-900">4.9/5</span>
              <span className="text-xs md:text-sm text-gray-500">from 3 reviews</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {[
              {
                avatar: '/avatars/ahmed.jpg',
                name: 'Ahmed B.',
                wilaya: 'Algiers',
                rating: 5,
                text: 'Excellent quality t-shirt! The cotton feels premium and the fit is perfect. Delivered to Algiers in just 2 days. Will definitely order again.',
                product: 'Premium Cotton T-Shirt',
              },
              {
                avatar: '/avatars/karim.jpg',
                name: 'Karim M.',
                wilaya: 'Oran',
                rating: 5,
                text: 'Jacket is amazing — exactly as pictured. Brother Shop is now my go-to store for menswear in Algeria.',
                product: 'Leather Bomber Jacket',
              },
              {
                avatar: '/avatars/said.jpg',
                name: 'Said R.',
                wilaya: 'Constantine',
                rating: 5,
                text: 'Ordered jeans for my husband and a hoodie for my brother. Both love the quality. Cash on delivery made it super easy.',
                product: 'Slim Fit Jeans',
              },
            ].map((review, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-xl transition-shadow border border-gray-100"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative w-14 h-14 rounded-full overflow-hidden flex-shrink-0">
                    <Image
                      src={review.avatar}
                      alt={review.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 text-sm md:text-base">{review.name}</h4>
                    <p className="text-xs text-gray-500">{review.wilaya}, Algeria</p>
                  </div>
                  <div className="flex">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <span key={idx} className="material-symbols-outlined text-yellow-400 text-lg">
                        star
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-sm md:text-base text-gray-700 leading-relaxed mb-3">
                  &ldquo;{review.text}&rdquo;
                </p>
                <p className="text-xs text-blue-600 font-semibold">— {review.product}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section — targets long-tail keywords + FAQ rich snippets */}
      <section className="py-12 md:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 md:mb-14">
            <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-600 mb-2">
              Frequently Asked Questions
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold text-gray-900">
              Everything You Need to Know
            </h2>
            <p className="text-sm md:text-base text-gray-600 mt-3 max-w-2xl mx-auto">
              Common questions about ordering, shipping, and returns at Brothers Shop Algeria.
            </p>
          </div>

          <div className="space-y-3 md:space-y-4">
            {[
              {
                q: 'How long does shipping take within Algeria?',
                a: 'Orders are delivered to all 58 wilayas within 24-72 hours via our courier partners. Algiers, Oran, Constantine, and other major cities typically receive orders in 24-48 hours. Remote wilayas may take up to 3 business days.',
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept Cash on Delivery (COD) across all 58 wilayas — the most popular option in Algeria. Pay when your order arrives at your door. No advance payment required.',
              },
              {
                q: 'How do I track my order?',
                a: 'Once your order ships, you will receive a tracking link via SMS and email. You can also view real-time order status by entering your order number and email on our Order Tracking page.',
              },
              {
                q: 'What is your return and exchange policy?',
                a: 'We offer a 30-day hassle-free return policy. Items must be unworn, unwashed, and with original tags. We provide free size exchanges — order the wrong size and we will send the correct one at no extra shipping cost.',
              },
              {
                q: 'Do you ship to all 58 wilayas of Algeria?',
                a: 'Yes, we deliver to every wilaya in Algeria including Adrar, Tindouf, Illizi, and Tamanrasset. Free shipping is available on orders over 10,000 DZD.',
              },
              {
                q: 'How do I find the right size?',
                a: 'Each product page includes a detailed size guide with measurements in centimeters. If you are between sizes, we recommend ordering one size up. Our customer support team is also happy to help with sizing advice.',
              },
            ].map((faq, index) => (
              <details
                key={index}
                className="group bg-gray-50 hover:bg-gray-100 rounded-2xl border border-gray-200 transition-colors"
              >
                <summary className="flex items-center justify-between gap-4 p-4 md:p-6 cursor-pointer list-none">
                  <h3 className="text-sm md:text-base font-bold text-gray-900 flex-1">{faq.q}</h3>
                  <span className="material-symbols-outlined text-gray-500 group-open:rotate-180 transition-transform shrink-0">
                    expand_more
                  </span>
                </summary>
                <div className="px-4 md:px-6 pb-4 md:pb-6 text-sm md:text-base text-gray-700 leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* SEO Content Section — keyword-rich copy for crawlers and users */}
      <section className="py-12 md:py-16 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl md:text-3xl font-extrabold mb-4 md:mb-6">
            Premium Men&apos;s Clothing Store in Algeria
          </h2>
          <div className="space-y-4 text-sm md:text-base text-blue-100 leading-relaxed">
            <p>
              Brothers Shop is Algeria&apos;s trusted online destination for premium men&apos;s
              clothing. We curate a modern collection of{' '}
              <strong className="text-white">t-shirts, jeans, jackets, hoodies, and shoes</strong>{' '}
              from international and local brands, designed for the contemporary Algerian man.
            </p>
            <p>
              Based in Constantine and shipping nationwide, we have served over{' '}
              <strong className="text-white">10,000+ customers</strong> across all 58 wilayas. Our
              commitment to quality, fast delivery, and customer satisfaction has made us one of the
              most reliable men&apos;s fashion e-commerce stores in Algeria.
            </p>
            <p>
              Shop with confidence: <strong className="text-white">cash on delivery</strong>, free
              returns, secure checkout, and 24/7 customer support in Arabic, French, and English.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
