'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

export default function ProductActions({
  productId,
  productName: _productName,
  stock,
  sizes,
  colors,
}: {
  productId: number;
  productName: string;
  stock: number;
  sizes: string[];
  colors: string[];
}) {
  const { t } = useTranslation();
  const router = useRouter();
  const [selectedSize, setSelectedSize] = useState(sizes.length === 1 ? sizes[0] : '');
  const [selectedColor, setSelectedColor] = useState(colors.length === 1 ? colors[0] : '');
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const { addToCart } = useCart();

  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;
  const maxAllowed = Math.min(stock, 100);

  const handleAddToCart = async () => {
    if (sizes.length > 0 && !selectedSize) {
      toast.error(t('productDetail.selectSizeError'));
      return;
    }

    setIsAdding(true);
    try {
      await addToCart(productId, quantity, selectedSize, selectedColor);
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (sizes.length > 0 && !selectedSize) {
      toast.error(t('productDetail.selectSizeError'));
      return;
    }

    setIsAdding(true);
    try {
      await addToCart(productId, quantity, selectedSize, selectedColor);
      router.push('/cart');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Size Selection */}
      {sizes.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs uppercase tracking-wider font-bold text-on-surface">
              {t('productDetail.selectSize')}:
              {selectedSize && (
                <strong className="text-primary ml-1 normal-case">{selectedSize}</strong>
              )}
            </span>

            <button
              type="button"
              onClick={() => setIsSizeGuideOpen(true)}
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">straighten</span>
              {t('productDetail.sizeGuide')}
            </button>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`min-w-[48px] h-12 px-3 rounded-2xl font-label-md text-xs font-bold transition-all ${
                  selectedSize === size
                    ? 'bg-primary text-on-primary shadow-md scale-105 ring-2 ring-primary/30'
                    : 'bg-surface-container-low text-on-surface border border-outline-variant/50 hover:border-primary/60'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color Selection */}
      {colors.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs uppercase tracking-wider font-bold text-on-surface">
              {t('productDetail.selectColor')}:
              {selectedColor && (
                <strong className="text-primary ml-1 normal-case">{selectedColor}</strong>
              )}
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  selectedColor === color
                    ? 'bg-on-surface text-surface border-on-surface shadow-sm'
                    : 'bg-surface-container-low text-on-surface border-outline-variant/50 hover:border-on-surface'
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stock Urgency Indicator */}
      {isOutOfStock ? (
        <div className="p-3.5 bg-error/10 border border-error/20 rounded-2xl flex items-center gap-2.5 text-error">
          <span className="material-symbols-outlined text-[20px]">block</span>
          <span className="text-xs font-bold">{t('productDetail.outOfStock')}</span>
        </div>
      ) : isLowStock ? (
        <div className="p-3.5 bg-orange-50 border border-orange-200 rounded-2xl flex items-center gap-2.5 text-orange-700">
          <span className="material-symbols-outlined text-[20px]">warning</span>
          <span className="text-xs font-bold">{t('productDetail.onlyLeft', { count: stock })}</span>
        </div>
      ) : (
        <div className="p-3 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-2.5 text-green-700">
          <span className="material-symbols-outlined text-[18px]">check_circle</span>
          <span className="text-xs font-semibold">
            {t('productDetail.inStockReady', { count: stock })}
          </span>
        </div>
      )}

      {/* Quantity & CTA Buttons */}
      <div className="space-y-3 pt-2">
        {/* Quantity Stepper */}
        <div className="flex items-center border border-outline-variant/50 rounded-2xl bg-surface-container-low p-1 shadow-inner w-36 justify-between mx-auto">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1 || isOutOfStock}
            className="w-10 h-10 flex items-center justify-center text-on-surface-variant hover:text-primary rounded-xl transition-colors disabled:opacity-30"
            aria-label={t('productDetail.decreaseQuantity')}
          >
            <span className="material-symbols-outlined text-[20px]">remove</span>
          </button>
          <span className="font-bold text-on-surface text-sm">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(maxAllowed, q + 1))}
            disabled={quantity >= maxAllowed || isOutOfStock}
            className="w-10 h-10 flex items-center justify-center text-on-surface-variant hover:text-primary rounded-xl transition-colors disabled:opacity-30"
            aria-label={t('productDetail.increaseQuantity')}
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
          </button>
        </div>

        {/* Order Now - Primary Button */}
        {!isOutOfStock && (
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isAdding}
            className="w-full py-4 px-6 rounded-2xl font-label-md text-sm font-bold bg-navy text-ivory shadow-lg hover:shadow-xl hover:bg-navy-light active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            {isAdding ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                {t('productDetail.orderNow')}
              </>
            )}
          </button>
        )}

        {/* Add to Cart - Secondary Button */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAdding}
          className={`w-full py-3 px-6 rounded-2xl font-label-md text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            isOutOfStock
              ? 'bg-surface-container-low text-outline cursor-not-allowed'
              : 'border-2 border-primary text-primary hover:bg-primary/10 active:scale-98'
          }`}
        >
          {isAdding ? (
            <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
              {t('productDetail.addToCart')}
            </>
          )}
        </button>
      </div>

      {/* Trust & Guarantee Cards */}
      <div className="pt-6 border-t border-outline-variant/30 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 bg-surface-container-low rounded-2xl flex items-center gap-2.5">
          <span className="material-symbols-outlined text-primary text-[20px]">local_shipping</span>
          <div>
            <p className="text-[11px] font-bold text-on-surface">
              {t('productDetail.trust.wilayas')}
            </p>
            <p className="text-[10px] text-outline">{t('productDetail.trust.wilayasText')}</p>
          </div>
        </div>

        <div className="p-3 bg-surface-container-low rounded-2xl flex items-center gap-2.5">
          <span className="material-symbols-outlined text-primary text-[20px]">verified</span>
          <div>
            <p className="text-[11px] font-bold text-on-surface">
              {t('productDetail.trust.quality')}
            </p>
            <p className="text-[10px] text-outline">{t('productDetail.trust.qualityText')}</p>
          </div>
        </div>

        <div className="p-3 bg-surface-container-low rounded-2xl flex items-center gap-2.5">
          <span className="material-symbols-outlined text-primary text-[20px]">sync</span>
          <div>
            <p className="text-[11px] font-bold text-on-surface">
              {t('productDetail.trust.returns')}
            </p>
            <p className="text-[10px] text-outline">{t('productDetail.trust.returnsText')}</p>
          </div>
        </div>
      </div>

      {/* Size Guide Modal */}
      {isSizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsSizeGuideOpen(false)}
        >
          <div
            className="bg-surface-container-lowest max-w-lg w-full rounded-3xl p-6 sm:p-8 shadow-2xl border border-outline-variant/40 animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant/30 mb-6">
              <h3 className="font-headline-sm text-lg font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  straighten
                </span>
                {t('sizeGuide.title')}
              </h3>
              <button
                onClick={() => setIsSizeGuideOpen(false)}
                className="text-outline hover:text-on-surface p-1"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="text-xs text-on-surface-variant mb-4">
              {t('sizeGuide.measurementsNote')}
            </p>

            <div className="overflow-x-auto mb-6">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant/40 text-on-surface font-bold">
                    <th className="py-2.5 px-3">{t('sizeGuide.size')}</th>
                    <th className="py-2.5 px-3">{t('sizeGuide.chestCm')}</th>
                    <th className="py-2.5 px-3">{t('sizeGuide.waistCm')}</th>
                    <th className="py-2.5 px-3">{t('sizeGuide.lengthCm')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 text-on-surface-variant">
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-on-surface">S</td>
                    <td className="py-2.5 px-3">92 - 96</td>
                    <td className="py-2.5 px-3">78 - 82</td>
                    <td className="py-2.5 px-3">68</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-on-surface">M</td>
                    <td className="py-2.5 px-3">97 - 102</td>
                    <td className="py-2.5 px-3">83 - 88</td>
                    <td className="py-2.5 px-3">70</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-on-surface">L</td>
                    <td className="py-2.5 px-3">103 - 108</td>
                    <td className="py-2.5 px-3">89 - 94</td>
                    <td className="py-2.5 px-3">72</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-on-surface">XL</td>
                    <td className="py-2.5 px-3">109 - 114</td>
                    <td className="py-2.5 px-3">95 - 100</td>
                    <td className="py-2.5 px-3">74</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-on-surface">XXL</td>
                    <td className="py-2.5 px-3">115 - 120</td>
                    <td className="py-2.5 px-3">101 - 106</td>
                    <td className="py-2.5 px-3">76</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <button
              onClick={() => setIsSizeGuideOpen(false)}
              className="w-full py-3 bg-primary text-on-primary rounded-full font-label-md text-xs font-bold"
            >
              {t('sizeGuide.gotIt')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
