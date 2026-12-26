'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import toast from 'react-hot-toast';

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickViewModal({ product, isOpen, onClose }: QuickViewModalProps) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity] = useState<number>(1);

  if (!isOpen || !product) return null;

  const sizes = product.sizes || [];
  const colors = product.colors || [];
  const activeSize = selectedSize || sizes[0] || '';
  const activeColor = selectedColor || colors[0] || '';

  const handleAddToCart = async () => {
    if (sizes.length > 0 && !activeSize) {
      toast.error('Please select a size');
      return;
    }
    await addToCart(product.id, quantity, activeSize, activeColor);
    onClose();
  };

  const formatDA = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '0 DZD' : `${Math.round(num).toLocaleString()} DZD`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative bg-white max-w-2xl w-full rounded-3xl shadow-2xl overflow-hidden z-10 grid grid-cols-1 md:grid-cols-2 animate-scaleUp">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-md text-gray-700 transition-all"
          aria-label="Close modal"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Product Image */}
        <div className="relative aspect-[3/4] md:aspect-auto bg-gray-100">
          {product.main_image_url ? (
            <Image
              src={product.main_image_url}
              alt={product.name}
              fill
              className="object-cover object-center"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <span className="material-symbols-outlined text-4xl">image_not_supported</span>
            </div>
          )}
        </div>

        {/* Product Details & Selection */}
        <div className="p-6 md:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
          <div>
            {product.category_name && (
              <span className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1 block">
                {product.category_name}
              </span>
            )}
            <h2 className="text-xl md:text-2xl font-bold text-navy mb-2 leading-snug">
              {product.name}
            </h2>
            <p className="text-xl font-extrabold text-navy mb-4">{formatDA(product.price)}</p>

            {product.description && (
              <p className="text-xs text-gray-600 line-clamp-3 mb-6 leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Size Selector */}
            {sizes.length > 0 && (
              <div className="mb-4">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
                  Size: <span className="text-navy">{activeSize}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[40px] h-10 px-3 rounded-xl text-xs font-bold transition-all ${
                        activeSize === size
                          ? 'bg-navy text-ivory shadow-md scale-105'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selector */}
            {colors.length > 0 && (
              <div className="mb-6">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-2">
                  Color: <span className="text-navy">{activeColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                        activeColor === color
                          ? 'bg-navy text-ivory shadow-md'
                          : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-gray-100">
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className={`w-full py-3.5 rounded-full font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all ${
                product.stock <= 0
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-navy hover:bg-navy-light text-ivory active:scale-95'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              {product.stock <= 0 ? 'Sold Out' : 'Add to Cart'}
            </button>

            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="block text-center text-xs font-bold text-gray-600 hover:text-navy transition-colors py-1"
            >
              View Full Details &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
