'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useTranslation, Trans } from 'react-i18next';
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
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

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
        <div className="w-12 h-12 rounded-full border-3 border-sand border-t-navy animate-spin" />
        <p className="text-sm text-gray-500 animate-pulse">Loading your cart...</p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-sand flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full text-center">
          <div className="w-32 h-32 mx-auto mb-8 rounded-full bg-navy flex items-center justify-center">
            <span className="material-symbols-outlined text-7xl text-camel">shopping_cart</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-navy mb-3">
            {t('cart.emptyCart') || 'Your cart is empty'}
          </h2>
          <p className="text-gray-500 mb-8 max-w-sm mx-auto leading-relaxed">
            {t('cart.emptyCartMessage') ||
              "Looks like you haven't added any items to your cart yet. Explore our latest premium menswear collection!"}
          </p>
          <Link
            href="/product"
            className="inline-flex items-center justify-center gap-2 bg-navy hover:bg-navy-light text-ivory px-8 py-4 rounded-full font-bold text-sm transition-all hover:scale-105 shadow-xl"
          >
            <span className="material-symbols-outlined text-[20px]">storefront</span>
            {t('cart.continueShopping') || 'Start Shopping'}
          </Link>
        </div>
      </div>
    );
  }

  const subtotal = parseFloat(cart.total || '0');
  const freeShippingLeft = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="min-h-screen bg-sand">
      {/* Mobile Summary Toggle */}
      <div className="lg:hidden sticky top-[72px] z-30 bg-white border-b border-gray-200 shadow-sm">
        <button
          onClick={() => setIsSummaryOpen(!isSummaryOpen)}
          className="w-full flex items-center justify-between px-4 py-3"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-700">receipt_long</span>
            <span className="font-semibold text-navy">{t('cart.orderSummary')}</span>
            <span className="text-xs text-gray-500">
              ({cart.total_items} {cart.total_items === 1 ? t('cart.item') : t('cart.items')})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-navy">{formatDA(subtotal)}</span>
            <span
              className={`material-symbols-outlined text-lg transition-transform ${
                isSummaryOpen ? 'rotate-180' : ''
              }`}
            >
              expand_more
            </span>
          </div>
        </button>

        {/* Collapsible Summary */}
        <div
          className={`overflow-hidden transition-all duration-300 ${
            isSummaryOpen ? 'max-h-96' : 'max-h-0'
          }`}
        >
          <div className="px-4 pb-4 border-t border-gray-100 pt-4 bg-gray-50">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">{t('cart.subtotal')}</span>
                <span className="font-medium">{formatDA(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{t('cart.shipping')}</span>
                <span className="text-gray-500 text-xs">{t('cart.calculatedAtCheckout')}</span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between font-bold">
                <span>{t('cart.total')}</span>
                <span className="text-navy">{formatDA(subtotal)}</span>
              </div>
            </div>
            <Link href="/checkout" className="block mt-4">
              <button className="w-full bg-navy text-ivory py-3.5 rounded-xl font-bold text-sm hover:bg-navy-light transition-colors shadow-lg flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                {t('productDetail.orderNow')}
              </button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 md:mb-8">
          <div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-navy">{t('cart.title')}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {cart.total_items} {cart.total_items === 1 ? t('cart.item') : t('cart.items')}
            </p>
          </div>
          <button
            onClick={openClearModal}
            className="text-sm text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors font-medium"
          >
            {t('cart.clearCart')}
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="bg-white rounded-2xl p-4 md:p-5 mb-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-camel-dark">local_shipping</span>
              <span className="text-sm font-semibold text-navy">
                {freeShippingLeft === 0 ? (
                  <span className="text-green-600 font-bold">{t('cart.freeShippingUnlocked')}</span>
                ) : (
                  <Trans
                    i18nKey="cart.addMoreForFreeShipping"
                    values={{ amount: formatDA(freeShippingLeft) }}
                    components={{ bold: <span className="text-navy font-bold" /> }}
                  />
                )}
              </span>
            </div>
            <span className="text-xs font-bold text-gray-500">
              {Math.round(freeShippingProgress)}%
            </span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                freeShippingLeft === 0
                  ? 'bg-green-500'
                  : 'bg-gradient-to-r from-camel-dark to-camel'
              }`}
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-7 space-y-3 md:space-y-4">
            {cart.items.map((item) => {
              const itemPrice = parseFloat(item.product_price);
              const itemTotal = itemPrice * item.quantity;
              const maxQty = item.max_quantity || item.product_stock || 100;
              const isLineUpdating = updatingId === item.id;
              const isAtMax = item.quantity >= maxQty;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3 md:p-4 shadow-sm border border-gray-100 hover:border-gray-200 transition-colors"
                >
                  <div className="flex gap-3 md:gap-4">
                    {/* Product Image */}
                    <Link
                      href={`/product/${item.product_slug}`}
                      className="relative w-20 h-24 md:w-24 md:h-28 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 hover:opacity-90 transition-opacity"
                    >
                      {item.product_image ? (
                        <Image
                          src={item.product_image}
                          alt={item.product_name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <span className="material-symbols-outlined text-3xl">
                            image_not_supported
                          </span>
                        </div>
                      )}
                    </Link>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/product/${item.product_slug}`}
                            className="font-bold text-navy hover:text-camel-dark transition-colors line-clamp-1 text-sm md:text-base"
                          >
                            {item.product_name}
                          </Link>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {item.size && (
                              <span className="text-[10px] md:text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                                {item.size}
                              </span>
                            )}
                            {item.color && (
                              <span className="text-[10px] md:text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                                {item.color}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => openRemoveModal(item)}
                          className="text-gray-400 hover:text-red-500 p-1 rounded-full hover:bg-red-50 transition-colors"
                          title="Remove item"
                        >
                          <span className="material-symbols-outlined text-xl">delete</span>
                        </button>
                      </div>

                      {/* Stock Warning */}
                      {item.product_stock <= 5 && item.product_stock > 0 && (
                        <p className="text-[10px] md:text-xs text-orange-600 font-medium mt-1.5 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[12px]">warning</span>
                          Only {item.product_stock} left
                        </p>
                      )}

                      {/* Quantity & Price */}
                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
                        <div className="flex items-center">
                          <button
                            onClick={() => {
                              if (item.quantity === 1) {
                                openRemoveModal(item);
                              } else {
                                handleUpdateQuantity(item.id, item.quantity - 1, maxQty);
                              }
                            }}
                            disabled={isLineUpdating}
                            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-navy hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-lg">
                              {item.quantity === 1 ? 'delete' : 'remove'}
                            </span>
                          </button>
                          <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1, maxQty)}
                            disabled={isLineUpdating || isAtMax}
                            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-navy hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <span className="material-symbols-outlined text-lg">add</span>
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400">{t('cart.itemTotal')}</p>
                          <p className="font-bold text-navy">{formatDA(itemTotal)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <Link
              href="/product"
              className="flex items-center gap-2 text-navy hover:text-camel-dark text-sm font-medium mt-2"
            >
              <span className="material-symbols-outlined text-xl">add_shopping_cart</span>
              {t('cart.addMoreItems')}
            </Link>
          </div>

          {/* Order Summary - Desktop */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-xl font-extrabold text-navy mb-4 pb-4 border-b border-gray-100">
                {t('cart.orderSummary')}
              </h2>

              <div className="space-y-3 mb-4 max-h-[300px] overflow-y-auto">
                {cart.items.map((item) => {
                  const itemTotal = parseFloat(item.product_price) * item.quantity;
                  return (
                    <div key={item.id} className="flex gap-3">
                      <div className="relative w-14 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.product_image ? (
                          <Image
                            src={item.product_image}
                            alt={item.product_name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <span className="material-symbols-outlined text-xl">image</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-navy line-clamp-1">
                          {item.product_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {item.size && `${item.size}`}
                          {item.size && item.color && ' / '}
                          {item.color && `${item.color}`}
                        </p>
                        <p className="text-xs text-gray-400">
                          {t('cart.qty')}: {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-navy">{formatDA(itemTotal)}</p>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t('cart.subtotal')}</span>
                  <span className="font-medium">{formatDA(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{t('cart.shipping')}</span>
                  <span className="text-gray-500 text-xs">{t('cart.calculatedAtCheckout')}</span>
                </div>
              </div>

              <div className="border-t border-gray-200 mt-4 pt-4">
                <div className="flex justify-between items-baseline mb-4">
                  <span className="text-lg font-bold text-navy">{t('cart.total')}</span>
                  <div className="text-right">
                    <p className="text-2xl font-extrabold text-navy">{formatDA(subtotal)}</p>
                    <p className="text-xs text-gray-400">{t('cart.exclShipping')}</p>
                  </div>
                </div>

                <Link href="/checkout">
                  <button className="w-full py-4 bg-navy text-ivory font-bold rounded-2xl hover:bg-navy-light transition-colors shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-xl">shopping_bag</span>
                    {t('productDetail.orderNow')}
                  </button>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="material-symbols-outlined text-green-600 text-lg">
                    verified_user
                  </span>
                  {t('cart.secureSafeCheckout')}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="material-symbols-outlined text-camel-dark text-lg">
                    local_shipping
                  </span>
                  {t('cart.fastDeliveryWilayas')}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="material-symbols-outlined text-camel-dark text-lg">cached</span>
                  {t('cart.easyExchange')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Checkout Button - Mobile */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 p-4 shadow-2xl z-20">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-500">{t('cart.total')}</p>
            <p className="text-xl font-extrabold text-navy">{formatDA(subtotal)}</p>
          </div>
          <Link href="/checkout" className="flex-1 max-w-xs">
            <button className="w-full py-3.5 bg-navy text-ivory font-bold rounded-2xl hover:bg-navy-light transition-colors shadow-xl flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-xl">shopping_bag</span>
              {t('productDetail.orderNow')}
            </button>
          </Link>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white max-w-sm w-full rounded-3xl p-6 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-4xl text-red-500">
                {confirmModal.type === 'clear' ? 'delete_sweep' : 'delete'}
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-navy text-center mb-2">
              {confirmModal.type === 'clear'
                ? t('cart.clearYourEntireCart')
                : t('cart.removeThisItem')}
            </h3>
            <p className="text-sm text-gray-500 text-center mb-6">
              {confirmModal.type === 'clear'
                ? t('cart.clearConfirmBody')
                : t('cart.confirmRemove', { name: confirmModal.itemName })}
            </p>
            <div className="flex gap-3">
              <button
                onClick={closeModal}
                disabled={isDeleting}
                className="flex-1 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                {t('cart.cancel')}
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 py-3 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg">delete</span>
                    {t('cart.confirm')}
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
