'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/lib/types';

const RECENTLY_VIEWED_KEY = 'brothers_shop_recently_viewed';
const MAX_RECENT = 6;

export const recordRecentlyViewed = (product: Product) => {
  try {
    const existing = localStorage.getItem(RECENTLY_VIEWED_KEY);
    let items: Product[] = existing ? JSON.parse(existing) : [];
    items = items.filter((item) => item.id !== product.id);
    items.unshift(product);
    if (items.length > MAX_RECENT) {
      items = items.slice(0, MAX_RECENT);
    }
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to record recently viewed product', e);
  }
};

interface RecentlyViewedProps {
  currentProductId?: number;
}

export default function RecentlyViewed({ currentProductId }: RecentlyViewedProps) {
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);

  useEffect(() => {
    try {
      const existing = localStorage.getItem(RECENTLY_VIEWED_KEY);
      if (existing) {
        const items: Product[] = JSON.parse(existing);
        setRecentProducts(items.filter((item) => item.id !== currentProductId));
      }
    } catch (e) {
      console.error('Failed to load recently viewed products', e);
    }
  }, [currentProductId]);

  if (recentProducts.length === 0) return null;

  const formatDA = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '0 DZD' : `${Math.round(num).toLocaleString()} DZD`;
  };

  return (
    <section className="py-12 bg-surface-container-low/50 border-t border-outline-variant/30">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        <h3 className="text-xl md:text-2xl font-bold text-on-surface mb-6 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[24px]">history</span>
          Recently Viewed Products
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {recentProducts.map((product) => (
            <Link
              key={product.id}
              href={`/product/${product.slug}`}
              className="group flex flex-col bg-surface-container-lowest rounded-2xl p-3 border border-outline-variant/30 hover:border-primary/50 hover:shadow-lg transition-all duration-300"
            >
              <div className="relative w-full aspect-[3/4] bg-surface-container-low rounded-xl overflow-hidden mb-3">
                {product.main_image_url ? (
                  <Image
                    src={product.main_image_url}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 20vw"
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-outline">
                    <span className="material-symbols-outlined text-2xl">image_not_supported</span>
                  </div>
                )}
              </div>
              <h4 className="font-title-lg text-xs md:text-sm font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1 mb-1">
                {product.name}
              </h4>
              <span className="text-xs font-black text-primary">{formatDA(product.price)}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
