'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { Product } from '@/lib/types';
import QuickViewModal from '@/components/product/QuickViewModal';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const formatDA = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '0 DZD' : `${Math.round(num).toLocaleString()} DZD`;
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Banner */}
      <div className="bg-gradient-to-r from-primary/10 via-surface-variant/30 to-primary/5 border-b border-outline-variant/30 py-8 mb-8">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
          <h1 className="text-2xl md:text-3xl font-extrabold text-on-surface mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[32px]">favorite</span>
            My Wishlist ({wishlist.length})
          </h1>
          <p className="text-sm text-on-surface-variant">
            Items you have saved for later. Easily add them to your cart when you&apos;re ready.
          </p>
        </div>
      </div>

      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        {wishlist.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-3xl p-12 text-center border border-outline-variant/30 shadow-sm max-w-lg mx-auto my-12">
            <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-4xl">favorite_border</span>
            </div>
            <h2 className="text-lg font-bold text-on-surface mb-2">Your wishlist is empty</h2>
            <p className="text-sm text-on-surface-variant mb-6">
              Browse our collections and tap the heart icon on any product to save it to your
              wishlist.
            </p>
            <Link
              href="/product"
              className="inline-block px-8 py-3 bg-primary text-on-primary rounded-full font-label-md text-xs font-bold shadow-md hover:bg-primary/90 transition-all"
            >
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {wishlist.map((product) => (
              <div
                key={product.id}
                className="group relative flex flex-col bg-surface-container-lowest rounded-3xl overflow-hidden border border-outline-variant/30 hover:border-primary/40 hover:shadow-xl transition-all duration-300"
              >
                {/* Image & Remove button */}
                <div className="relative w-full aspect-[3/4] bg-surface-container-low overflow-hidden">
                  <Link href={`/product/${product.slug}`} className="block w-full h-full">
                    {product.main_image_url ? (
                      <Image
                        src={product.main_image_url}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-outline">
                        <span className="material-symbols-outlined text-4xl">
                          image_not_supported
                        </span>
                      </div>
                    )}
                  </Link>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    className="absolute top-3 right-3 w-9 h-9 bg-white/90 hover:bg-white rounded-full flex items-center justify-center text-error shadow-md transition-all hover:scale-110"
                    title="Remove from wishlist"
                  >
                    <span className="material-symbols-outlined text-[20px]">delete</span>
                  </button>

                  {/* Quick View / Add to Cart Overlay */}
                  <div className="absolute bottom-3 inset-x-3 flex gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    <button
                      onClick={() => setQuickViewProduct(product)}
                      className="flex-1 py-2.5 bg-surface-container-lowest text-on-surface hover:bg-surface border border-outline-variant/50 rounded-xl font-label-md text-xs font-bold shadow-md flex items-center justify-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">visibility</span>
                      Quick View
                    </button>
                    <button
                      onClick={() => {
                        if (product.sizes && product.sizes.length > 0) {
                          setQuickViewProduct(product);
                        } else {
                          addToCart(product.id, 1, '', product.colors?.[0] || '');
                        }
                      }}
                      disabled={product.stock <= 0}
                      className="flex-1 py-2.5 bg-primary text-on-primary hover:bg-primary/90 rounded-xl font-label-md text-xs font-bold shadow-md flex items-center justify-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                      {product.stock <= 0 ? 'Out of stock' : 'Add'}
                    </button>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    {product.category_name && (
                      <span className="text-[11px] uppercase tracking-wider text-outline font-semibold block mb-1">
                        {product.category_name}
                      </span>
                    )}
                    <Link href={`/product/${product.slug}`}>
                      <h3 className="font-title-lg text-sm sm:text-base font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                        {product.name}
                      </h3>
                    </Link>
                  </div>

                  <div className="flex items-baseline justify-between mt-3 pt-2 border-t border-outline-variant/20">
                    <span className="font-headline-sm text-base sm:text-lg font-black text-primary">
                      {formatDA(product.price)}
                    </span>
                    {product.stock <= 0 && (
                      <span className="text-[11px] font-bold text-error">Sold Out</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <QuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
