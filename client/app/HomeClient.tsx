'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { useTranslation, Trans } from 'react-i18next';
import { useState } from 'react';
import toast from 'react-hot-toast';
import ThreeDTilt from '@/components/common/ThreeDTilt';
import { motion } from 'framer-motion';
import { Reveal } from '@/components/motion/Reveal';
import { StaggerGrid } from '@/components/motion/StaggerGrid';
import {
  CinematicHeroMotion,
  BreathingCTA,
  CountUp,
  FloatingParticles,
  ScrollMorphDivider,
  ScrollSwoosh,
  WordStaggerHeading,
  LetterStaggerHeading,
  ShineSweep,
} from '@/components/motion';
import { motionTokens } from '@/components/motion/tokens';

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
      toast.success(t('homepage.addedToCart'));
    } catch (error) {
      toast.error(t('homepage.addToCartFailed'));
    } finally {
      setAddingId(null);
    }
  };

  const categories = [
    { slug: 't-shirts', image: '/categories/t-shirts.svg', label: 'T-Shirts' },
    { slug: 'jeans', image: '/categories/jeans.svg', label: 'Jeans' },
    { slug: 'jackets', image: '/categories/jackets.svg', label: 'Jackets' },
    { slug: 'hoodies', image: '/categories/hoodies.svg', label: 'Hoodies' },
    { slug: 'shoes', image: '/categories/shoes.svg', label: 'Shoes' },
    { slug: 'accessories', image: '/categories/accessories.svg', label: 'Accessories' },
  ];

  const reviews = [
    { id: 'r1', avatar: '/avatars/ahmed.jpg', name: 'Ahmed B.', rating: 5 },
    { id: 'r2', avatar: '/avatars/karim.jpg', name: 'Karim M.', rating: 5 },
    { id: 'r3', avatar: '/avatars/said.jpg', name: 'Said R.', rating: 5 },
  ];

  const faqIds = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'];

  return (
    <div className="min-h-screen bg-ivory text-navy">
      {/* Hero — cinematic with floating particles */}
      <section className="relative overflow-hidden bg-navy text-ivory">
        {/* Ambient blur orbs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 right-[-12%] h-[440px] w-[440px] rounded-full bg-camel/10 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-[-25%] left-[-12%] h-[400px] w-[400px] rounded-full bg-navy-light/50 blur-3xl"
        />

        {/* Floating fabric particles — GPU-accelerated, subtle */}
        <FloatingParticles count={20} color="198,156,109" minSize={2} maxSize={5} mouseReactive />

        <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 py-24 md:py-36 text-center">
          <CinematicHeroMotion baseDelay={0.1}>
            <span className="inline-flex items-center gap-3 text-sm font-medium text-camel">
              <span className="h-px w-8 bg-camel" />
              {t('homepage.newArrivals')}
            </span>

            {/* Letter-stagger title — each letter animates individually */}
            <h1 className="mt-6 font-serif text-4xl font-semibold leading-[1.06] tracking-normal text-ivory sm:text-6xl md:text-7xl">
              <LetterStaggerHeading>
                {t('hero.title') || 'Menswear, tailored for everyday'}
              </LetterStaggerHeading>
            </h1>

            {/* Word-stagger subtitle */}
            <motion.p
              className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory/70 md:text-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: motionTokens.ease, delay: 0.5 }}
            >
              {t('hero.subtitle') ||
                'Premium essentials cut from considered fabrics — modern shapes for the way you actually dress, delivered across Algeria.'}
            </motion.p>

            {/* Breathing CTAs */}
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
              <BreathingCTA delay={0.7}>
                <Link
                  href="/product"
                  className="group inline-flex items-center justify-center gap-2 rounded-md bg-camel px-8 py-4 font-semibold text-navy transition-colors hover:bg-camel-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-camel focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
                >
                  {t('hero.button') || 'Shop the collection'}
                  <span className="material-symbols-outlined text-[20px] transition-transform group-hover:translate-x-0.5">
                    arrow_forward
                  </span>
                </Link>
              </BreathingCTA>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: motionTokens.ease, delay: 0.65 }}
              >
                <Link
                  href="/about"
                  className="inline-flex items-center justify-center rounded-md border border-ivory/25 px-8 py-4 font-semibold text-ivory transition-colors hover:bg-ivory/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory/50 focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
                >
                  {t('homepage.ourStory')}
                </Link>
              </motion.div>
            </div>

            {/* Counting stats with scroll-triggered animation */}
            <motion.div
              className="mx-auto mt-14 flex max-w-lg items-center justify-center divide-x divide-ivory/15"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, ease: motionTokens.ease, delay: 0.9 }}
            >
              <div className="px-6 text-center sm:px-8">
                <dd className="font-serif text-3xl text-ivory md:text-4xl">
                  <CountUp value={58} suffix="" />
                </dd>
                <dt className="mt-1 text-xs text-ivory/50">{t('homepage.wilayasCovered')}</dt>
              </div>
              <div className="px-6 text-center sm:px-8">
                <dd className="font-serif text-3xl text-ivory md:text-4xl">
                  <CountUp value="10" suffix="K+" />
                </dd>
                <dt className="mt-1 text-xs text-ivory/50">{t('homepage.happyCustomers')}</dt>
              </div>
              <div className="px-6 text-center sm:px-8">
                <dd className="font-serif text-3xl text-ivory md:text-4xl">24h</dd>
                <dt className="mt-1 text-xs text-ivory/50">{t('homepage.fastDeliveryStat')}</dt>
              </div>
            </motion.div>
          </CinematicHeroMotion>
        </div>
      </section>

      {/* Scroll swoosh divider after hero */}
      <ScrollSwoosh />

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
        {/* Word-stagger heading */}
        <Reveal className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between md:mb-14">
          <div>
            <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
              <span className="h-px w-8 bg-camel" />
              {t('homepage.handpicked')}
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-normal text-navy md:text-5xl">
              <WordStaggerHeading>
                {t('homepage.featuredProducts') || 'Featured pieces'}
              </WordStaggerHeading>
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
        </Reveal>

        {featuredProducts.length === 0 ? (
          <div className="rounded-lg border border-outline bg-white py-16 text-center">
            <span className="material-symbols-outlined mb-4 block text-6xl text-camel/40">
              shopping_bag
            </span>
            <p className="text-sm font-medium text-muted">{t('homepage.noProducts')}</p>
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-2 border-l border-t border-outline md:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ThreeDTilt
                key={product.id}
                className="rounded-2xl"
                maxTilt={12}
                glareStrength={0.16}
              >
                <div className="group relative border-b border-r border-outline bg-white rounded-2xl transition-colors hover:border-camel">
                  <Link
                    href={`/product/${product.slug}`}
                    className="relative block aspect-[3/4] overflow-hidden bg-sand rounded-t-2xl"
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

                    {/* Shine sweep overlay on hover */}
                    <ShineSweep>
                      <div className="absolute inset-0 pointer-events-none rounded-t-2xl" />
                    </ShineSweep>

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
                            <motion.span
                              initial={{ rotate: -90, scale: 0 }}
                              animate={{ rotate: 0, scale: 1 }}
                              transition={{ duration: 0.3, ease: 'backOut' }}
                            >
                              <span className="h-4 w-4 animate-spin rounded-full border-2 border-ivory border-t-transparent" />
                            </motion.span>
                          ) : (
                            <>
                              <span className="material-symbols-outlined text-[16px] sm:text-[18px]">
                                shopping_bag
                              </span>
                              <span className="hidden sm:inline">{t('homepage.quickAdd')}</span>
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
                        aria-label={t('homepage.addToCartAria', { name: product.name })}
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
              </ThreeDTilt>
            ))}
          </StaggerGrid>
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

      {/* Scroll morph divider */}
      <ScrollMorphDivider />

      {/* Why shop with us */}
      <section className="bg-sand">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
          <Reveal className="mb-10 max-w-2xl md:mb-14">
            <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
              <span className="h-px w-8 bg-camel" />
              {t('homepage.ourPromise')}
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-normal text-navy md:text-5xl">
              <WordStaggerHeading>{t('homepage.consideredQuality')}</WordStaggerHeading>
            </h2>
          </Reveal>

          <Reveal
            delay={0.1}
            className="grid grid-cols-1 overflow-hidden rounded-lg border border-outline bg-white sm:grid-cols-2 md:grid-cols-3"
          >
            {[
              { icon: 'local_shipping', title: 'fastDelivery', text: 'fastDeliveryText' },
              { icon: 'verified', title: 'premiumQuality', text: 'premiumQualityText' },
              { icon: 'cached', title: 'easyReturns', text: 'easyReturnsText' },
            ].map((feature, index) => (
              <motion.div
                key={feature.title}
                className="border-b border-outline p-8 sm:border-r md:p-10 md:border-b-0"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, ease: motionTokens.ease, delay: 0.15 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -2 }}
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-md bg-navy">
                  <span className="material-symbols-outlined text-[28px] text-camel">
                    {feature.icon}
                  </span>
                </div>
                <h3 className="mb-3 font-serif text-xl font-semibold text-navy">
                  {t(`homepage.${feature.title}`)}
                </h3>
                <p className="text-sm leading-relaxed text-muted md:text-base">
                  {t(`homepage.${feature.text}`)}
                </p>
              </motion.div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Scroll swoosh divider */}
      <ScrollSwoosh />

      {/* Shop by category — editorial masonry layout */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="mb-10 max-w-2xl md:mb-14">
          <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
            <span className="h-px w-8 bg-camel" />
            {t('homepage.shopByCategory')}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-normal text-navy md:text-5xl">
            <WordStaggerHeading>{t('homepage.findYourStyle')}</WordStaggerHeading>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            {t('homepage.browseCollection')}
          </p>
        </Reveal>

        {/* Mixed-height editorial grid */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
          {/* Featured large card — first category spans 2 cols, 2 rows */}
          {categories[0] && (
            <motion.div
              key={categories[0].slug}
              className="relative col-span-2 row-span-2 overflow-hidden rounded-2xl md:rounded-3xl"
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ scale: 1.01 }}
            >
              <Link
                href={`/product?category=${categories[0].slug}`}
                className="group block relative h-full min-h-[320px] md:min-h-[480px]"
              >
                <Image
                  src={categories[0].image}
                  alt={categories[0].label}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-900 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/40 to-navy/10" />
                <div className="absolute inset-0 bg-gradient-to-r from-navy/60 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
                  <span className="inline-block rounded-full bg-camel/20 backdrop-blur-sm px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-camel mb-3">
                    {t('homepage.featured')}
                  </span>
                  <h3 className="font-serif text-2xl font-semibold text-ivory md:text-4xl lg:text-5xl">
                    {categories[0].label}
                  </h3>
                  <p className="mt-2 text-sm text-ivory/80 md:text-base md:max-w-md">
                    {t(`homepage.categories.${categories[0].slug}.description`)}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-camel text-sm font-semibold transition-transform group-hover:translate-x-1">
                    {t('homepage.explore')}
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </span>
                </div>
              </Link>
            </motion.div>
          )}

          {/* Remaining categories — 2x3 stacked grid */}
          {categories.slice(1).map((cat, i) => (
            <motion.div
              key={cat.slug}
              className="relative overflow-hidden rounded-xl md:rounded-2xl"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.3 + i * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <Link
                href={`/product?category=${cat.slug}`}
                className="group block relative aspect-square md:aspect-[3/4]"
              >
                <Image
                  src={cat.image}
                  alt={cat.label}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                  <h3 className="font-serif text-base font-semibold text-ivory md:text-xl">
                    {cat.label}
                  </h3>
                  <p className="text-[11px] text-ivory/70 md:text-xs">
                    {t(`homepage.categories.${cat.slug}.description`)}
                  </p>
                </div>
                <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-ivory/90 opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100 group-hover:scale-110">
                  <span className="material-symbols-outlined text-sm text-navy">arrow_forward</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Scroll morph divider */}
      <ScrollMorphDivider />

      {/* Customer reviews — staggered with hover lift */}
      <section className="bg-sand">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24">
          <Reveal className="mb-10 max-w-2xl md:mb-14">
            <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
              <span className="h-px w-8 bg-camel" />
              {t('homepage.customerReviews')}
            </span>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-normal text-navy md:text-5xl">
              <WordStaggerHeading>{t('homepage.trustedAcrossAlgeria')}</WordStaggerHeading>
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
              <span className="text-xs text-muted md:text-sm">
                {t('homepage.fromReviews', { count: reviews.length })}
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {reviews.map((review, index) => (
              <motion.figure
                key={review.id}
                className="flex flex-col rounded-xl border border-outline bg-white p-6 md:p-8"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, ease: motionTokens.ease, delay: 0.15 + index * 0.15 }}
                whileHover={{ y: -4, boxShadow: '0 12px 32px rgba(0,0,0,0.08)' }}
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
                    <p className="text-xs text-muted">
                      {t(`homepage.reviews.${review.id}.wilaya`)}, {t('homepage.algeria')}
                    </p>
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
                  &ldquo;{t(`homepage.reviews.${review.id}.text`)}&rdquo;
                </blockquote>
                <p className="mt-auto text-xs font-semibold text-camel-dark">
                  — {t(`homepage.reviews.${review.id}.product`)}
                </p>
              </motion.figure>
            ))}
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-24">
        <Reveal className="mb-10 max-w-2xl md:mb-14">
          <span className="inline-flex items-center gap-3 text-sm font-medium text-camel-dark">
            <span className="h-px w-8 bg-camel" />
            {t('homepage.questionsAnswered')}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-normal text-navy md:text-5xl">
            <WordStaggerHeading>{t('homepage.everythingYouNeed')}</WordStaggerHeading>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            {t('homepage.commonQuestions')}
          </p>
        </Reveal>

        <Reveal delay={0.1} className="space-y-3">
          {faqIds.map((id, index) => (
            <motion.details
              key={id}
              className="group rounded-lg border border-outline bg-white transition-colors open:border-camel/60"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20px' }}
              transition={{ duration: 0.5, ease: motionTokens.ease, delay: 0.1 + index * 0.08 }}
              whileHover={{ borderColor: 'rgba(198,156,109,0.3)' }}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 md:p-6">
                <h3 className="flex-1 text-sm font-semibold text-navy md:text-base">
                  {t(`homepage.faqs.${id}.q`)}
                </h3>
                <span className="material-symbols-outlined shrink-0 text-camel-dark transition-transform group-open:rotate-180">
                  expand_more
                </span>
              </summary>
              <div className="px-4 pb-4 text-sm leading-relaxed text-muted md:px-6 md:pb-6 md:text-base">
                {t(`homepage.faqs.${id}.a`)}
              </div>
            </motion.details>
          ))}
        </Reveal>
      </section>

      {/* Scroll morph divider before closing section */}
      <ScrollMorphDivider />

      {/* Closing / SEO */}
      <section className="bg-navy text-ivory">
        <Reveal className="mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-20">
          <span className="inline-flex items-center gap-3 text-sm font-medium text-camel">
            <span className="h-px w-8 bg-camel" />
            {t('homepage.aboutBrothersShop')}
          </span>
          <h2 className="mt-4 font-serif text-2xl font-semibold tracking-normal md:text-4xl">
            <WordStaggerHeading>{t('homepage.premiumForAlgeria')}</WordStaggerHeading>
          </h2>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-ivory/70 md:text-base">
            <p>
              <Trans
                i18nKey="homepage.closingP1"
                components={{ b: <strong className="font-semibold text-camel" /> }}
              />
            </p>
            <p>
              <Trans
                i18nKey="homepage.closingP2"
                components={{ b: <strong className="font-semibold text-camel" /> }}
              />
            </p>
            <p>
              <Trans
                i18nKey="homepage.closingP3"
                components={{ b: <strong className="font-semibold text-camel" /> }}
              />
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
