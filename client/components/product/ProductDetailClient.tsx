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
    <div className="min-h-screen bg-gray-50 pb-32 lg:pb-16">
      {/* Breadcrumb Bar - Mobile Simplified */}
      <div className="bg-white border-b border-gray-200 sticky top-[72px] z-10">
        <div className="max-w-7xl mx-auto px-4 py-2.5">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 overflow-x-auto whitespace-nowrap">
            <Link href="/" className="hover:text-gray-900 flex items-center gap-1 flex-shrink-0">
              <span className="material-symbols-outlined text-sm">home</span>
              <span className="hidden sm:inline">Home</span>
            </Link>
            <span className="text-gray-300">/</span>
            <Link href="/product" className="hover:text-gray-900 flex-shrink-0">
              Shop
            </Link>
            {product.category_name && (
              <>
                <span className="text-gray-300">/</span>
                <span className="text-gray-500 flex-shrink-0">{product.category_name}</span>
              </>
            )}
            <span className="text-gray-300">/</span>
            <span className="text-gray-900 font-medium truncate max-w-[120px] sm:max-w-xs">
              {product.name}
            </span>
          </div>
        </div>
      </div>

      {/* Main Product Container */}
      <div className="max-w-7xl mx-auto px-4 py-4 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-7">
            <ProductGallery images={allImages} productName={product.name} />
          </div>

          {/* Right Column: Product Info & Purchase Form */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 space-y-5">
              {/* Header Info */}
              <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100">
                {/* Category Pill */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                    {product.category_name || 'Men Collection'}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">SKU #{product.id}</span>
                </div>

                {/* Product Title */}
                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-3 leading-tight">
                  {product.name}
                </h1>

                {/* Price & Stock */}
                <div className="flex items-baseline gap-3 mb-4 pb-4 border-b border-gray-100">
                  <span className="text-2xl md:text-3xl font-extrabold text-blue-600">
                    {formatDA(product.price)}
                  </span>
                  {product.stock > 0 ? (
                    <span className="text-[10px] md:text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full border border-green-200 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" />
                      In Stock
                    </span>
                  ) : (
                    <span className="text-[10px] md:text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-full border border-red-200">
                      Sold Out
                    </span>
                  )}
                </div>

                {/* Description */}
                {product.description && (
                  <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
                )}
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
                    { id: 'details', label: 'Features', icon: 'check_circle' },
                    { id: 'shipping', label: 'Shipping', icon: 'local_shipping' },
                    { id: 'care', label: 'Care', icon: 'water_drop' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`pb-2 text-xs font-bold uppercase tracking-wider transition-colors relative flex items-center gap-1.5 ${
                        activeTab === tab.id
                          ? 'text-blue-600'
                          : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">{tab.icon}</span>
                      {tab.label}
                      {activeTab === tab.id && (
                        <span className="absolute bottom-0 inset-x-0 h-0.5 bg-blue-600 rounded-full" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="text-xs text-gray-600 leading-relaxed">
                  {activeTab === 'details' && (
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-blue-600 text-sm mt-0.5">
                          check
                        </span>
                        <span>Premium tailored fit designed for modern comfort</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-blue-600 text-sm mt-0.5">
                          check
                        </span>
                        <span>High durability stitching built to last</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-blue-600 text-sm mt-0.5">
                          check
                        </span>
                        <span>Original design by Brothers Shop</span>
                      </li>
                    </ul>
                  )}

                  {activeTab === 'shipping' && (
                    <div className="space-y-2">
                      <p className="flex items-start gap-2">
                        <span>🚚</span>
                        <span>
                          <strong>Delivery to 58 Wilayas:</strong> 24-72 hours
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <span>🎁</span>
                        <span>
                          <strong>Free Shipping:</strong> Orders over 10,000 DZD
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <span>🔄</span>
                        <span>
                          <strong>Returns:</strong> 30-day exchange policy
                        </span>
                      </p>
                    </div>
                  )}

                  {activeTab === 'care' && (
                    <div className="space-y-2">
                      <p>🧼 Machine wash cold (30°C) with similar colors</p>
                      <p>🚫 Do not bleach or tumble dry on high heat</p>
                      <p>👕 Iron inside out on medium heat if needed</p>
                    </div>
                  )}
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
            <p className="text-xs text-gray-500">Price</p>
            <p className="text-xl font-extrabold text-blue-600">{formatDA(product.price)}</p>
          </div>
          <button
            onClick={() => {
              const actionsDiv = document.querySelector('[data-product-actions]');
              if (actionsDiv) {
                const sizeButtons = actionsDiv.querySelectorAll('button');
                const sizeBtn = Array.from(sizeButtons).find(b => b.textContent?.trim());
                if (sizeBtn) sizeBtn.click();
              }
            }}
            className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">shopping_cart</span>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
