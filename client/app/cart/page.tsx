'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useTranslation } from 'react-i18next';
import { getErrorMessage } from '@/lib/errors';
import toast from 'react-hot-toast';

interface ConfirmModalState {
  isOpen: boolean;
  type: 'item' | 'clear';
  itemId?: number;
  itemName?: string;
  itemImage?: string;
  itemSize?: string;
  itemColor?: string;
}

export default function CartPage() {
  const { t } = useTranslation();
  const { cart, updateQuantity, removeItem, clearCart, isLoading } = useCart();
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    isOpen: false,
    type: 'item',
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const FREE_SHIPPING_THRESHOLD = 10000;

  const handleUpdateQuantity = async (itemId: number, newQuantity: number, maxQty?: number) => {
    if (newQuantity < 1) return;
    if (maxQty && newQuantity > maxQty) {
      toast.error(t('cart.maxQuantity') || `Maximum available quantity is ${maxQty}`);
      return;
    }

    setUpdatingId(itemId);

    try {
      await updateQuantity(itemId, newQuantity);
      toast.success(t('cart.updateSuccess') || 'Quantity updated');
    } catch (error: any) {
      toast.error(getErrorMessage(error, t('cart.updateFailed') || 'Failed to update quantity'));
    } finally {
      setUpdatingId(null);
    }
  };

  const openRemoveModal = (item: {
    id: number;
    product_name: string;
    product_image?: string;
    size?: string;
    color?: string;
  }) => {
    setConfirmModal({
      isOpen: true,
      type: 'item',
      itemId: item.id,
      itemName: item.product_name,
      itemImage: item.product_image,
      itemSize: item.size,
      itemColor: item.color,
    });
  };

  const openClearModal = () => {
    setConfirmModal({
      isOpen: true,
      type: 'clear',
    });
  };

  const closeModal = () => {
    if (isDeleting) return;
    setConfirmModal({ isOpen: false, type: 'item' });
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      if (confirmModal.type === 'item' && confirmModal.itemId) {
        await removeItem(confirmModal.itemId);
        toast.success(t('cart.removeSuccess') || 'Item removed from cart');
      } else if (confirmModal.type === 'clear') {
        await clearCart();
        toast.success(t('cart.cleared') || 'Cart cleared successfully');
      }
      setConfirmModal({ isOpen: false, type: 'item' });
    } catch (error: any) {
      toast.error(
        getErrorMessage(
          error,
          confirmModal.type === 'clear'
            ? t('cart.clearFailed') || 'Failed to clear cart'
            : t('cart.removeFailed') || 'Failed to remove item'
        )
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDA = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '0 DZD' : `${Math.round(num).toLocaleString()} DZD`;
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center gap-4">
        <div className="relative w-16 h-16">
          <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
        </div>
        <p className="font-body-md text-on-surface-variant animate-pulse">
          {t('products.loading') || 'Loading your cart...'}
        </p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-20">
        <div className="max-w-lg mx-auto bg-surface-container-lowest border border-outline-variant/40 rounded-3xl p-8 sm:p-12 text-center shadow-lg">
          <div className="w-24 h-24 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-5xl">shopping_cart</span>
          </div>
          <h2 className="font-headline-sm text-headline-sm text-on-surface mb-3">
            {t('cart.emptyCart') || 'Your cart is empty'}
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mb-8 leading-relaxed">
            {t('cart.emptyCartMessage') ||
              "Looks like you haven't added any items to your cart yet. Explore our latest premium menswear collection!"}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/product"
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-on-primary px-8 py-3.5 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">storefront</span>
              {t('cart.continueShopping') || 'Start Shopping'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = parseFloat(cart.total || '0');
  const freeShippingLeft = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface font-bold">
              {t('cart.title') || 'Shopping Cart'}
            </h1>
            <span className="px-3 py-1 bg-primary/10 text-primary font-label-md text-label-md rounded-full font-semibold">
              {cart.total_items} {cart.total_items === 1 ? 'item' : 'items'}
            </span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Review your selected items before proceeding to checkout.
          </p>
        </div>

        <Link
          href="/product"
          className="inline-flex items-center gap-1.5 text-primary hover:text-primary/80 font-label-md text-label-md font-medium group transition-colors"
        >
          <span className="material-symbols-outlined text-[18px] group-hover:-translate-x-1 transition-transform">
            arrow_back
          </span>
          {t('cart.continueShopping') || 'Continue Shopping'}
        </Link>
      </div>

      {/* Free Shipping Progress Alert */}
      <div className="mb-8 p-4 md:p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-sm">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[22px]">
              local_shipping
            </span>
            <span className="font-label-md text-label-md font-semibold text-on-surface">
              {freeShippingLeft === 0 ? (
                <span className="text-green-700 flex items-center gap-1">
                  🎉 You unlocked <strong>FREE Shipping</strong> across Algeria!
                </span>
              ) : (
                <span>
                  Add <strong className="text-primary">{formatDA(freeShippingLeft)}</strong> more
                  for <strong>FREE Shipping</strong>!
                </span>
              )}
            </span>
          </div>
          <span className="text-xs font-bold text-on-surface-variant">
            {Math.round(freeShippingProgress)}%
          </span>
        </div>
        <div className="w-full bg-surface-container-low h-2.5 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              freeShippingLeft === 0 ? 'bg-green-600' : 'bg-primary'
            }`}
            style={{ width: `${freeShippingProgress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => {
            const itemPrice = parseFloat(item.product_price);
            const itemTotal = itemPrice * item.quantity;
            const maxQty = item.max_quantity || item.product_stock || 100;
            const isLineUpdating = updatingId === item.id;
            const isAtMax = item.quantity >= maxQty;

            return (
              <div
                key={item.id}
                className="relative bg-surface-container-lowest rounded-2xl p-4 sm:p-6 shadow-sm border border-outline-variant/30 hover:border-outline-variant/60 transition-all"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                  {/* Product Image */}
                  <Link
                    href={`/product/${item.product_slug}`}
                    className="w-24 h-28 sm:w-28 sm:h-32 flex-shrink-0 rounded-xl overflow-hidden bg-surface-container-low relative group block"
                  >
                    {item.product_image ? (
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-outline">
                        <span className="material-symbols-outlined text-3xl">
                          image_not_supported
                        </span>
                      </div>
                    )}
                  </Link>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex justify-between items-start gap-3 mb-2">
                      <div>
                        <Link
                          href={`/product/${item.product_slug}`}
                          className="font-title-lg text-title-lg text-on-surface hover:text-primary transition-colors font-semibold line-clamp-1"
                        >
                          {item.product_name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          {item.size && (
                            <span className="inline-flex items-center gap-1 text-xs bg-surface-container-low px-2.5 py-1 rounded-md text-on-surface-variant font-medium">
                              <span className="text-outline">Size:</span> {item.size}
                            </span>
                          )}
                          {item.color && (
                            <span className="inline-flex items-center gap-1 text-xs bg-surface-container-low px-2.5 py-1 rounded-md text-on-surface-variant font-medium">
                              <span className="text-outline">Color:</span> {item.color}
                            </span>
                          )}
                          <span className="text-xs text-on-surface-variant font-semibold">
                            {formatDA(itemPrice)} / unit
                          </span>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => openRemoveModal(item)}
                        disabled={isLineUpdating}
                        className="text-outline hover:text-error transition-colors p-2 rounded-full hover:bg-error/10 disabled:opacity-50"
                        title={t('cart.removeItem') || 'Remove item'}
                        aria-label="Remove item"
                      >
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>

                    {/* Stock Alert if low */}
                    {item.product_stock <= 5 && item.product_stock > 0 && (
                      <p className="text-xs text-orange-600 font-medium mb-3 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">warning</span>
                        Only {item.product_stock} left in stock
                      </p>
                    )}

                    {/* Stepper and Line Total */}
                    <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-outline-variant/20">
                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-outline-variant/50 rounded-full bg-surface-container-low p-0.5 shadow-inner">
                          <button
                            onClick={() => {
                              if (item.quantity === 1) {
                                openRemoveModal(item);
                              } else {
                                handleUpdateQuantity(item.id, item.quantity - 1, maxQty);
                              }
                            }}
                            disabled={isLineUpdating}
                            className="w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-lowest transition-all rounded-full disabled:opacity-40"
                            title={item.quantity === 1 ? 'Remove item' : 'Decrease quantity'}
                            aria-label="Decrease quantity"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              {item.quantity === 1 ? 'delete' : 'remove'}
                            </span>
                          </button>

                          <span className="font-label-md text-label-md text-on-surface w-9 text-center font-bold">
                            {isLineUpdating ? (
                              <div className="inline-block w-3.5 h-3.5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              item.quantity
                            )}
                          </span>

                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1, maxQty)}
                            disabled={isLineUpdating || isAtMax}
                            className="w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-lowest transition-all rounded-full disabled:opacity-40 disabled:hover:bg-transparent"
                            title={isAtMax ? 'Max stock reached' : 'Increase quantity'}
                            aria-label="Increase quantity"
                          >
                            <span className="material-symbols-outlined text-[18px]">add</span>
                          </button>
                        </div>

                        {isAtMax && (
                          <span className="text-[11px] text-outline font-medium">Max stock</span>
                        )}
                      </div>

                      {/* Line Subtotal */}
                      <div className="text-right">
                        <span className="text-xs text-outline block">Total</span>
                        <span className="font-headline-sm text-lg md:text-xl font-bold text-on-surface">
                          {formatDA(itemTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Action Row */}
          <div className="flex items-center justify-between pt-2">
            <Link
              href="/product"
              className="text-primary hover:underline font-label-md text-label-md flex items-center gap-1 font-medium"
            >
              <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
              Add more items
            </Link>

            <button
              onClick={openClearModal}
              className="text-error hover:text-error/80 hover:bg-error/10 px-3 py-1.5 rounded-lg transition-colors font-label-md text-label-md flex items-center gap-1.5 font-medium"
            >
              <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
              {t('cart.clearCart') || 'Clear Cart'}
            </button>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-[100px] bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-md border border-outline-variant/30">
            <h2 className="font-headline-sm text-headline-sm text-on-surface mb-6 border-b border-outline-variant/40 pb-4 font-bold flex items-center justify-between">
              <span>{t('cart.orderSummary') || 'Order Summary'}</span>
              <span className="text-sm font-normal text-on-surface-variant">
                {cart.total_items} {cart.total_items === 1 ? 'item' : 'items'}
              </span>
            </h2>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">
                  {t('cart.subtotal') || 'Subtotal'}
                </span>
                <span className="font-semibold text-on-surface">{formatDA(subtotal)}</span>
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className="text-on-surface-variant font-medium">
                  {t('cart.shipping') || 'Estimated Shipping'}
                </span>
                <span className="font-semibold text-on-surface">
                  {freeShippingLeft === 0 ? (
                    <span className="text-green-600 uppercase text-xs font-bold bg-green-50 px-2 py-0.5 rounded">
                      Free
                    </span>
                  ) : (
                    'Calculated at checkout'
                  )}
                </span>
              </div>
            </div>

            <div className="border-t border-outline-variant/40 pt-5 mb-6">
              <div className="flex justify-between items-baseline">
                <span className="font-title-lg text-title-lg text-on-surface font-bold">
                  {t('cart.total') || 'Total'}
                </span>
                <div className="text-right">
                  <span className="font-headline-sm text-2xl font-black text-primary block">
                    {formatDA(subtotal)}
                  </span>
                  <span className="text-[11px] text-outline">Excl. wilaya shipping</span>
                </div>
              </div>
            </div>

            <Link href="/checkout" className="block w-full">
              <button className="w-full bg-primary hover:bg-primary/90 active:scale-[0.98] text-on-primary font-label-md text-label-md py-4 rounded-full shadow-md hover:shadow-lg transition-all duration-300 flex justify-center items-center gap-2 font-bold">
                {t('cart.proceedToCheckout') || 'Proceed to Checkout'}
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </Link>

            {/* Trust Badges */}
            <div className="mt-6 pt-6 border-t border-outline-variant/30 space-y-3">
              <div className="flex items-center gap-3 text-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-primary text-[18px]">
                  verified_user
                </span>
                <span>100% Safe & Secure Checkout</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-primary text-[18px]">
                  local_shipping
                </span>
                <span>Fast Delivery to all 58 Wilayas in Algeria</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-primary text-[18px]">cached</span>
                <span>30-Day Easy Exchange Policy</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-surface-container-lowest max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-2xl border border-outline-variant/40 animate-scaleUp">
            <div className="w-14 h-14 rounded-full bg-error/10 text-error flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-3xl">
                {confirmModal.type === 'clear' ? 'delete_sweep' : 'delete'}
              </span>
            </div>

            <h3 className="font-headline-sm text-headline-sm text-center text-on-surface font-bold mb-2">
              {confirmModal.type === 'clear'
                ? t('cart.confirmClear') || 'Clear Your Entire Cart?'
                : 'Remove Item?'}
            </h3>

            <p className="font-body-md text-sm text-on-surface-variant text-center mb-6">
              {confirmModal.type === 'clear'
                ? 'Are you sure you want to remove all items from your cart? This action cannot be undone.'
                : `Are you sure you want to remove "${confirmModal.itemName}" from your shopping cart?`}
            </p>

            {confirmModal.type === 'item' && (
              <div className="flex items-center gap-3 p-3 bg-surface-container-low rounded-2xl mb-6">
                {confirmModal.itemImage && (
                  <img
                    src={confirmModal.itemImage}
                    alt={confirmModal.itemName || ''}
                    className="w-12 h-14 object-cover rounded-lg bg-surface-variant flex-shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-label-md text-xs font-bold text-on-surface truncate">
                    {confirmModal.itemName}
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    {confirmModal.itemSize && `Size: ${confirmModal.itemSize}`}
                    {confirmModal.itemSize && confirmModal.itemColor && ' | '}
                    {confirmModal.itemColor && `Color: ${confirmModal.itemColor}`}
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={isDeleting}
                className="flex-1 py-3 px-4 border border-outline-variant/60 rounded-full font-label-md text-label-md font-semibold text-on-surface hover:bg-surface-container-low transition-colors disabled:opacity-50"
              >
                {t('cart.cancel') || 'Cancel'}
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 py-3 px-4 bg-error hover:bg-error/90 text-on-error rounded-full font-label-md text-label-md font-bold shadow-md hover:shadow-lg transition-all flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                    {t('cart.confirm') || 'Remove'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
