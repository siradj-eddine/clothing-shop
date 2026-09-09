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

  const categories = [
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
  ];

  const reviews = [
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
      text: 'Jacket is amazing — exactly as pictured. Brothers Shop is now my go-to store for menswear in Algeria.',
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
  ];

  const faqs = [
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
  ];

  return (
    <div className="min-h-screen bg-ivory text-navy">
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-ivory">
        {/* Soft, static warm glow — no scattered motion */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 right-[-12%] h-[440px] w-[440px] rounded-full bg-camel/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[-25%] left-[-12%] h-[400px] w-[400px] rounded-full bg-navy-light/50 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 py-24 md:py-36 text-center">
          <span className="inline-flex items-center gap-3 text-sm font-medium text-camel">
            <span className="h-px w-8 bg-camel" />
            New arrivals for 2026
          </span>

          <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-ivory sm:text-6xl md:text-7xl">
            {t('hero.title') || 'Menswear, tailored for everyday'}
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory/70 md:text-lg">
            {t('hero.subtitle') ||
              'Premium essentials cut from considered fabrics — modern shapes for the way you actually dress, delivered across Algeria.'}
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              href="/product"
              className="group inline-flex items-center justify-center gap-2 rounded-md bg-camel px-8 py-4 font-semibold text-navy transition-colors hover:bg-camel-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-camel focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
            >
              {t('hero.button') || 'Shop the collection'}
              <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-0.5">
                arrow_forward
              </span>
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center rounded-md border border-ivory/25 px-8 py-4 font-semibold text-ivory transition-colors hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50 focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
            >
              Our story
            </Link>
          </div>

          {/* Trust signals — hairline separated, not boxed */}
          <dl className="mx-auto mt-14 flex max-w-lg items-center justify-center divide-x divide-ivory/15">
            <div className="px-6 text-center sm:px-8">
              <dd className="font-serif text-3xl text-ivory md:text-4xl">58</dd>
              <dt className="mt-1 text-xs text-ivory/50">Wilayas covered</dt>
            </div>
            <div className="px-6 text-center sm:px-8">
              <dd className="font-serif text-3xl text-ivory md:text-4xl">10K+</dd>
              <dt className="mt-1 text-xs text-ivory/50">Happy customers</dt>
            </div>
            <div className="px-6 text-center sm:px-8">
              <dd className="font-serif text-3xl text-ivory md:text-4xl">24h</dd>
              <dt className="mt-1 text-xs text-ivory/50">Fast delivery</dt>
            </div>
          </dl>
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between md:mb-14">
          <div>
            <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
              <span className="h-px w-8 bg-camel" />
              Handpicked this season
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-navy md:text-5xl">
              {t('homepage.featuredProducts') || 'Featured pieces'}
            </h2>
          </div>
          <Link
            href="/product"
            className="group hidden items-center gap-2 text-sm font-semibold text-navy transition-colors hover:text-camel-dark sm:inline-flex"
          >
            {t('homepage.viewAll') || 'View all'}
            <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-1">
              arrow_forward
            </span>
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="rounded-lg border border-outline bg-white py-16 text-center">
            <span className="material-symbols-outlined mb-4 block text-6xl text-camel/40">
              shopping_bag
            </span>
            <p className="text-sm font-medium text-muted">No products available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 border-l border-t border-outline md:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="group relative border-b border-r border-outline bg-white transition-colors hover:border-camel"
              >
                <Link
                  href={`/product/${product.slug}`}
                  className="relative block aspect-[3/4] overflow-hidden bg-sand"
                >
                  {product.main_image_url ? (
                    <Image
                      src={product.main_image_url}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-camel/40">
                      <span className="material-symbols-outlined text-5xl">
                        image_not_supported
                      </span>
                    </div>
                  )}

                  {/* Badge */}
                  <div className="absolute left-3 top-3">
                    {product.stock === 0 ? (
                      <span className="rounded-sm bg-navy px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-ivory sm:text-xs">
                        {t('products.soldOut') || 'Sold Out'}
                      </span>
                    ) : product.stock < 10 ? (
                      <span className="rounded-sm bg-camel px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-navy sm:text-xs">
                        {t('products.lowStock') || 'Low Stock'}
                      </span>
                    ) : null}
                  </div>

                  {/* Quick add overlay */}
                  {product.stock > 0 && (
                    <div className="absolute inset-x-0 bottom-0 z-20 translate-y-0 opacity-100 transition-all duration-300 sm:translate-y-4 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleQuickAdd(product);
                        }}
                        disabled={addingId === product.id}
                        className="flex w-full items-center justify-center gap-2 bg-navy py-3.5 px-4 text-xs font-semibold uppercase tracking-wide text-ivory transition-all hover:bg-navy-light active:scale-[0.98] sm:text-sm"
                      >
                        {addingId === product.id ? (
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-ivory border-t-transparent" />
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[16px] sm:text-[18px]">
                              shopping_bag
                            </span>
                            <span className="hidden sm:inline">Quick add</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </Link>

                <div className="p-4 sm:p-5">
                  <Link href={`/product/${product.slug}`}>
                    <h3 className="mb-1 line-clamp-1 text-sm font-semibold text-navy transition-colors hover:text-camel-dark sm:text-base">
                      {product.name}
                    </h3>
                  </Link>
                  {product.category_name && (
                    <p className="mb-2 text-[11px] font-medium text-muted sm:text-xs">
                      {product.category_name}
                    </p>
                  )}
                  <div className="mt-2 flex items-center justify-between sm:mt-3">
                    <span className="text-base font-semibold text-navy sm:text-lg">
                      {formatDA(product.price)}
                    </span>
                    <button
                      onClick={() => handleQuickAdd(product)}
                      disabled={product.stock === 0 || addingId === product.id}
                      aria-label={`Add ${product.name} to cart`}
                      className={`rounded-md p-2 transition-all sm:hidden ${
                        product.stock === 0
                          ? 'bg-sand text-muted'
                          : 'bg-navy text-ivory active:scale-95'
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

        <div className="mt-10 text-center sm:hidden">
          <Link
            href="/product"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-navy px-6 py-3 text-sm font-semibold text-ivory"
          >
            {t('homepage.viewAll') || 'View all products'}
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </div>
      </section>

      {/* Why shop with us */}
      <section className="bg-sand">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
          <div className="mb-10 max-w-2xl md:mb-14">
            <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
              <span className="h-px w-8 bg-camel" />
              Our promise
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-navy md:text-5xl">
              Considered from thread to doorstep
            </h2>
          </div>

          <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-outline bg-white sm:grid-cols-2 md:grid-cols-3">
            <div className="border-b border-outline p-8 sm:border-r md:p-10 md:border-b-0">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-md bg-navy">
                <span className="material-symbols-outlined text-[28px] text-camel">
                  local_shipping
                </span>
              </div>
              <h3 className="mb-3 font-serif text-xl font-semibold text-navy">Fast delivery</h3>
              <p className="text-sm leading-relaxed text-muted md:text-base">
                Free shipping on orders over 10,000 DZD. Delivered to all 58 wilayas within 24-72h.
              </p>
            </div>

            <div className="border-b border-outline p-8 md:border-r md:p-10 md:border-b-0">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-md bg-navy">
                <span className="material-symbols-outlined text-[28px] text-camel">verified</span>
              </div>
              <h3 className="mb-3 font-serif text-xl font-semibold text-navy">Premium quality</h3>
              <p className="text-sm leading-relaxed text-muted md:text-base">
                Authentic menswear crafted with the finest materials, made to last well beyond the
                season.
              </p>
            </div>

            <div className="p-8 sm:col-span-2 md:col-span-1 md:p-10">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-md bg-navy">
                <span className="material-symbols-outlined text-[28px] text-camel">cached</span>
              </div>
              <h3 className="mb-3 font-serif text-xl font-semibold text-navy">Easy returns</h3>
              <p className="text-sm leading-relaxed text-muted md:text-base">
                A 30-day, no-questions exchange policy. Shop with complete confidence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
        <div className="mb-10 max-w-2xl md:mb-14">
          <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
            <span className="h-px w-8 bg-camel" />
            Shop by category
          </span>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-navy md:text-5xl">
            Find your style
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Browse a curated collection of premium men&apos;s clothing, organized by category.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/product?category=${cat.slug}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-outline shadow-sm transition-shadow duration-300 hover:shadow-xl"
            >
              <Image
                src={cat.image}
                alt={`${cat.title} - Brothers Shop Algeria`}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-ivory md:p-6">
                <h3 className="font-serif text-lg font-semibold md:text-2xl">{cat.title}</h3>
                <p className="text-xs text-ivory/80 md:text-sm">{cat.description}</p>
              </div>
              <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                <span className="material-symbols-outlined text-lg text-navy">arrow_forward</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Customer reviews */}
      <section className="bg-sand">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
          <div className="mb-10 max-w-2xl md:mb-14">
            <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
              <span className="h-px w-8 bg-camel" />
              Customer reviews
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-navy md:text-5xl">
              Worn and trusted across Algeria
            </h2>
            <div className="mt-4 flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <span
                    key={s}
                    className="material-symbols-outlined text-[22px] text-camel is-filled"
                  >
                    star
                  </span>
                ))}
              </div>
              <span className="text-sm font-semibold text-navy md:text-base">4.9 / 5</span>
              <span className="text-xs text-muted md:text-sm">from 3 reviews</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {reviews.map((review, i) => (
              <figure
                key={i}
                className="flex flex-col rounded-xl border border-outline bg-white p-6 md:p-8"
              >
                <div className="mb-4 flex items-center gap-4">
                  <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={review.avatar}
                      alt={review.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-navy md:text-base">{review.name}</p>
                    <p className="text-xs text-muted">{review.wilaya}, Algeria</p>
                  </figcaption>
                  <div className="flex">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <span
                        key={idx}
                        className="material-symbols-outlined text-lg text-camel is-filled"
                      >
                        star
                      </span>
                    ))}
                  </div>
                </div>
                <blockquote className="mb-3 text-sm leading-relaxed text-navy/80 md:text-base">
                  &ldquo;{review.text}&rdquo;
                </blockquote>
                <p className="mt-auto text-xs font-semibold text-camel-dark">— {review.product}</p>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-24">
        <div className="mb-10 max-w-2xl md:mb-14">
          <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
            <span className="h-px w-8 bg-camel" />
            Questions, answered
          </span>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-navy md:text-5xl">
            Everything you need to know
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Common questions about ordering, shipping, and returns at Brothers Shop Algeria.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <details
              key={index}
              className="group rounded-lg border border-outline bg-white transition-colors open:border-camel/60"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 md:p-6">
                <h3 className="flex-1 text-sm font-semibold text-navy md:text-base">{faq.q}</h3>
                <span className="material-symbols-outlined shrink-0 text-camel-dark transition-transform group-open:rotate-180">
                  expand_more
                </span>
              </summary>
              <div className="px-4 pb-4 text-sm leading-relaxed text-muted md:px-6 md:pb-6 md:text-base">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Closing / SEO — dark bookend */}
      <section className="bg-navy text-ivory">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-20">
          <span className="inline-flex items-center gap-3 text-sm font-medium text-camel">
            <span className="h-px w-8 bg-camel" />
            About Brothers Shop
          </span>
          <h2 className="mt-4 font-serif text-2xl font-semibold tracking-tight md:text-4xl">
            Premium men&apos;s clothing, made for Algeria
          </h2>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-ivory/70 md:text-base">
            <p>
              Brothers Shop is Algeria&apos;s trusted online destination for premium men&apos;s
              clothing. We curate a modern collection of{' '}
              <strong className="font-semibold text-camel">
                t-shirts, jeans, jackets, hoodies, and shoes
              </strong>{' '}
              from international and local brands, designed for the contemporary Algerian man.
            </p>
            <p>
              Based in Constantine and shipping nationwide, we have served over{' '}
              <strong className="font-semibold text-camel">10,000+ customers</strong> across all 58
              wilayas. Our commitment to quality, fast delivery, and customer satisfaction has made
              us one of the most reliable men&apos;s fashion stores in Algeria.
            </p>
            <p>
              Shop with confidence:{' '}
              <strong className="font-semibold text-camel">cash on delivery</strong>, free returns,
              secure checkout, and support in Arabic, French, and English.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
