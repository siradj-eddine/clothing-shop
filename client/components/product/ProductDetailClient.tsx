'use client';

import { useState } from 'react';
import Link from 'next/link';
import ProductGallery from '@/components/product/ProductGallery';
import ProductActions from '@/components/product/ProductActions';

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
  const [activeTab, setActiveTab] = useState<'details' | 'shipping' | 'care'>('details');

  const formatDA = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '0 DZD' : `${Math.round(num).toLocaleString()} DZD`;
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Breadcrumb Bar */}
      <div className="bg-surface-container-lowest border-b border-outline-variant/30 sticky top-16 md:top-20 z-10 backdrop-blur-md">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-outline">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">home</span>
              Home
            </Link>
            <span className="text-outline-variant">/</span>
            <Link href="/product" className="hover:text-primary transition-colors">
              Collection
            </Link>
            {product.category_name && (
              <>
                <span className="text-outline-variant">/</span>
                <span className="text-outline">{product.category_name}</span>
              </>
            )}
            <span className="text-outline-variant">/</span>
            <span className="text-on-surface truncate max-w-[180px] sm:max-w-xs">
              {product.name}
            </span>
          </div>
        </div>
      </div>

      {/* Main Product Container */}
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 xl:col-span-7">
            <ProductGallery images={allImages} productName={product.name} />
          </div>

          {/* Right Column: Product Info & Purchase Form */}
          <div className="lg:col-span-6 xl:col-span-5">
            <div className="bg-surface-container-lowest rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-md">
              {/* Category Pill */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs uppercase font-bold tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full">
                  {product.category_name || 'Men Collection'}
                </span>
                <span className="text-xs font-mono text-outline">SKU #{product.id}</span>
              </div>

              {/* Product Title */}
              <h1 className="font-display-lg-mobile md:font-display-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight mb-3">
                {product.name}
              </h1>

              {/* Price & Stock Header */}
              <div className="flex items-baseline gap-3 mb-6 pb-6 border-b border-outline-variant/30">
                <span className="font-headline-sm text-2xl sm:text-3xl font-black text-primary">
                  {formatDA(product.price)}
                </span>
                {product.stock > 0 ? (
                  <span className="text-xs font-bold text-green-700 bg-green-50 px-2.5 py-1 rounded-full border border-green-200 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
                    In Stock
                  </span>
                ) : (
                  <span className="text-xs font-bold text-error bg-error/10 px-2.5 py-1 rounded-full border border-error/20">
                    Sold Out
                  </span>
                )}
              </div>

              {/* Short Description */}
              {product.description && (
                <div className="mb-6">
                  <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Actions Form */}
              <ProductActions
                productId={product.id}
                productName={product.name}
                stock={product.stock}
                sizes={availableSizes}
                colors={availableColors}
              />

              {/* Info Tabs Section */}
              <div className="mt-8 pt-6 border-t border-outline-variant/30">
                <div className="flex border-b border-outline-variant/30 gap-6">
                  <button
                    onClick={() => setActiveTab('details')}
                    className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors relative ${
                      activeTab === 'details'
                        ? 'text-primary'
                        : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    Features
                    {activeTab === 'details' && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-primary rounded-full" />
                    )}
                  </button>

                  <button
                    onClick={() => setActiveTab('shipping')}
                    className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors relative ${
                      activeTab === 'shipping'
                        ? 'text-primary'
                        : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    Shipping & Delivery
                    {activeTab === 'shipping' && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-primary rounded-full" />
                    )}
                  </button>

                  <button
                    onClick={() => setActiveTab('care')}
                    className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors relative ${
                      activeTab === 'care' ? 'text-primary' : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    Fabric & Care
                    {activeTab === 'care' && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-primary rounded-full" />
                    )}
                  </button>
                </div>

                <div className="pt-4 text-xs text-on-surface-variant leading-relaxed">
                  {activeTab === 'details' && (
                    <ul className="space-y-2">
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[16px]">
                          check
                        </span>
                        <span>Premium tailored fit designed for modern comfort</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[16px]">
                          check
                        </span>
                        <span>High durability stitching built to last through everyday wear</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[16px]">
                          check
                        </span>
                        <span>Original design by Brothers Shop Constantine</span>
                      </li>
                    </ul>
                  )}

                  {activeTab === 'shipping' && (
                    <div className="space-y-2">
                      <p>
                        🚚 <strong>Delivery to 58 Wilayas:</strong> Estimated 24-72 hours depending
                        on your wilaya.
                      </p>
                      <p>
                        🎁 <strong>Free Shipping:</strong> Automatically applied for orders over
                        10,000 DZD.
                      </p>
                      <p>
                        🔄 <strong>Exchange & Return:</strong> 30-day hassle-free replacement on
                        unworn items with tags.
                      </p>
                    </div>
                  )}

                  {activeTab === 'care' && (
                    <div className="space-y-2">
                      <p>🧼 Machine wash cold (30°C) with similar colors.</p>
                      <p>🚫 Do not bleach or tumble dry on high heat.</p>
                      <p>👕 Iron inside out on medium heat if needed.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
