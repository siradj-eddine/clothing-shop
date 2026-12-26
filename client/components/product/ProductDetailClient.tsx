'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import ProductGallery from '@/components/product/ProductGallery';
import ProductActions from '@/components/product/ProductActions';
import RecentlyViewed, { recordRecentlyViewed } from '@/components/product/RecentlyViewed';

interface ProductImage {
  id: number;
  image: string;
  image_url: string;
  is_main: boolean;
  sort_order: number;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  promo_price: string | null;
  stock: number;
  sizes: string[];
  colors: string[];
  is_active: boolean;
  images: ProductImage[];
  main_image_url: string;
  category_name: string;
}

interface ProductDetailClientProps {
  product: Product;
  allImages: ProductImage[];
  availableSizes: string[];
  availableColors: string[];
}

export default function ProductDetailClient({
  product,
  allImages,
  availableSizes,
  availableColors,
}: ProductDetailClientProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'details' | 'shipping' | 'care'>('details');

  useEffect(() => {
    if (product) {
      recordRecentlyViewed(product as any);
    }
  }, [product]);

  const formatDA = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '0 DZD' : `${Math.round(num).toLocaleString()} DZD`;
  };

  const hasPromo =
    product.promo_price !== null &&
    product.promo_price !== undefined &&
    parseFloat(product.promo_price) > 0 &&
    parseFloat(product.promo_price) < parseFloat(product.price);

  const discountPercent = hasPromo
    ? Math.round((1 - parseFloat(product.promo_price!) / parseFloat(product.price)) * 100)
    : 0;

  const displayPrice = hasPromo ? product.promo_price! : product.price;

  return (
    <div className="min-h-screen bg-sand pb-32 lg:pb-16">
      {/* Breadcrumb Bar - Mobile Simplified */}
      <div className="bg-white border-b border-gray-200 sticky top-[72px] z-10">
        <div className="max-w-7xl mx-auto px-4 py-2.5">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-navy flex items-center gap-1 flex-shrink-0">
              <span className="material-symbols-outlined text-sm">home</span>
              <span className="hidden sm:inline">{t('productDetail.home')}</span>
            </Link>
            <span className="text-gray-300">/</span>
            <Link href="/product" className="hover:text-navy flex-shrink-0">
              {t('productDetail.shop')}
            </Link>
            {product.category_name && (
              <>
                <span className="text-gray-300">/</span>
                <span className="text-gray-500 flex-shrink-0">{product.category_name}</span>
              </>
            )}
            <span className="text-gray-300">/</span>
            <span className="text-navy font-medium truncate max-w-[120px] sm:max-w-xs">
              {product.name}
            </span>
          </div>
        </div>
      </div>

      {/* Main Product Landing Container */}
      <div className="max-w-7xl mx-auto px-4 py-4 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-7">
            <ProductGallery images={allImages} productName={product.name} />
          </div>

          {/* Right Column: Product Info & Purchase Form (Landing Page Layout) */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 space-y-5">
              {/* Header Info */}
              <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100">
                {/* Category Pill & SKU */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-navy bg-sand px-2.5 py-1 rounded-full">
                    {product.category_name || t('productDetail.menCollection')}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {t('productDetail.sku', { id: product.id })}
                  </span>
                </div>

                {/* Social Proof Rating Banner */}
                <div className="flex items-center gap-2 mb-3 bg-amber-50 border border-amber-200/60 p-2.5 rounded-xl">
                  <div className="flex text-amber-500 text-sm">★★★★★</div>
                  <span className="text-xs font-bold text-amber-900">
                    {t('productDetail.landing.rating')}
                  </span>
                </div>

                {/* Product Title */}
                <h1 className="text-2xl md:text-3xl font-extrabold text-navy mb-3 leading-tight">
                  {product.name}
                </h1>

                {/* Price, Promo Badge & Stock */}
                <div className="flex items-baseline gap-3 mb-4 pb-4 border-b border-gray-100 flex-wrap">
                  {hasPromo ? (
                    <>
                      <span className="text-2xl md:text-3xl font-extrabold text-red-600">
                        {formatDA(product.promo_price!)}
                      </span>
                      <span className="text-lg md:text-xl text-gray-400 line-through font-semibold">
                        {formatDA(product.price)}
                      </span>
                      <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-full border border-red-200">
                        SAVE {discountPercent}%
                      </span>
                    </>
                  ) : (
                    <span className="text-2xl md:text-3xl font-extrabold text-navy">
                      {formatDA(product.price)}
                    </span>
                  )}

                  {product.stock > 0 ? (
                    <span className="text-[10px] md:text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full border border-green-200 flex items-center gap-1 ml-auto">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" />
                      {t('productDetail.inStock')}
                    </span>
                  ) : (
                    <span className="text-[10px] md:text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200 ml-auto">
                      {t('productDetail.soldOut')}
                    </span>
                  )}
                </div>

                {/* Description */}
                {product.description && (
                  <p className="text-sm text-gray-600 leading-relaxed mb-4">
                    {product.description}
                  </p>
                )}

                {/* Verified Testimonial Quote */}
                <div className="bg-gradient-to-br from-sand/60 to-sand p-3.5 rounded-xl border border-gray-200/60 shadow-sm">
                  <div className="flex items-center gap-1.5 mb-1 text-amber-500 text-xs">
                    <span>★★★★★</span>
                    <span className="text-gray-500 font-medium text-[11px]">Verified Buyer</span>
                  </div>
                  <p className="text-xs text-navy italic font-medium mb-1">
                    {t('productDetail.landing.reviewText')}
                  </p>
                  <p className="text-[11px] font-bold text-gray-500">
                    — {t('productDetail.landing.reviewer')}
                  </p>
                </div>
              </div>

              {/* Actions Form */}
              <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100">
                <ProductActions
                  productId={product.id}
                  productName={product.name}
                  stock={product.stock}
                  sizes={availableSizes}
                  colors={availableColors}
                />
              </div>

              {/* Info Tabs */}
              <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100">
                <div className="flex border-b border-gray-200 gap-4 mb-4">
                  {[
                    {
                      id: 'details',
                      label: t('productDetail.tabs.features'),
                      icon: 'check_circle',
                    },
                    {
                      id: 'shipping',
                      label: t('productDetail.tabs.shipping'),
                      icon: 'local_shipping',
                    },
                    { id: 'care', label: t('productDetail.tabs.care'), icon: 'water_drop' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`pb-2 text-xs font-bold uppercase tracking-wider transition-colors relative flex items-center gap-1.5 ${
                        activeTab === tab.id ? 'text-navy' : 'text-gray-500 hover:text-navy'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">{tab.icon}</span>
                      {tab.label}
                      {activeTab === tab.id && (
                        <span className="absolute bottom-0 inset-x-0 h-0.5 bg-camel rounded-full" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="text-xs text-gray-600 leading-relaxed">
                  {activeTab === 'details' && (
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-camel-dark text-sm mt-0.5">
                          check
                        </span>
                        <span>{t('productDetail.features.f1')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-camel-dark text-sm mt-0.5">
                          check
                        </span>
                        <span>{t('productDetail.features.f2')}</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-camel-dark text-sm mt-0.5">
                          check
                        </span>
                        <span>{t('productDetail.features.f3')}</span>
                      </li>
                    </ul>
                  )}

                  {activeTab === 'shipping' && (
                    <div className="space-y-2">
                      <p className="flex items-start gap-2">
                        <span>🚚</span>
                        <span>
                          <strong>{t('productDetail.shippingTab.deliveryLabel')}</strong>{' '}
                          {t('productDetail.shippingTab.deliveryValue')}
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <span>🎁</span>
                        <span>
                          <strong>{t('productDetail.shippingTab.freeShippingLabel')}</strong>{' '}
                          {t('productDetail.shippingTab.freeShippingValue')}
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <span>🔄</span>
                        <span>
                          <strong>{t('productDetail.shippingTab.returnsLabel')}</strong>{' '}
                          {t('productDetail.shippingTab.returnsValue')}
                        </span>
                      </p>
                    </div>
                  )}

                  {activeTab === 'care' && (
                    <div className="space-y-2">
                      <p>🧼 {t('productDetail.care.c1')}</p>
                      <p>🚫 {t('productDetail.care.c2')}</p>
                      <p>👕 {t('productDetail.care.c3')}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* FAQ Accordion Section */}
              <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-sm text-navy mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-camel text-lg">help</span>
                  {t('productDetail.landing.faqTitle')}
                </h3>
                <div className="space-y-3">
                  {[
                    { q: t('productDetail.landing.q1'), a: t('productDetail.landing.a1') },
                    { q: t('productDetail.landing.q2'), a: t('productDetail.landing.a2') },
                    { q: t('productDetail.landing.q3'), a: t('productDetail.landing.a3') },
                  ].map((faq, index) => (
                    <details
                      key={index}
                      className="group bg-sand/40 p-3 rounded-xl border border-gray-200/50"
                    >
                      <summary className="font-bold text-xs text-navy cursor-pointer flex items-center justify-between">
                        {faq.q}
                        <span className="material-symbols-outlined text-sm text-gray-400 group-open:rotate-180 transition-transform">
                          expand_more
                        </span>
                      </summary>
                      <p className="text-xs text-gray-600 mt-2 pt-2 border-t border-gray-200/40 leading-relaxed">
                        {faq.a}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 shadow-2xl z-30 p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-500">{t('productDetail.price')}</p>
            <div className="flex items-baseline gap-2">
              <p className="text-xl font-extrabold text-navy">{formatDA(displayPrice)}</p>
              {hasPromo && (
                <p className="text-xs text-gray-400 line-through">{formatDA(product.price)}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => {
              const actionsDiv = document.querySelector('[data-product-actions]');
              if (actionsDiv) {
                const sizeButtons = actionsDiv.querySelectorAll('button');
                const sizeBtn = Array.from(sizeButtons).find((b) => b.textContent?.trim());
                if (sizeBtn) sizeBtn.click();
              }
            }}
            className="px-6 py-3 bg-navy text-ivory font-bold rounded-xl hover:bg-navy-light transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">shopping_cart</span>
            {t('productDetail.addToCart')}
          </button>
        </div>
      </div>

      <RecentlyViewed currentProductId={product.id} />
    </div>
  );
}
