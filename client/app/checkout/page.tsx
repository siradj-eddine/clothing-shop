'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { ordersApi } from '@/lib/api';
import { wilayas, getShippingCost } from '@/lib/wilayas';
import { useTranslation } from 'react-i18next';
import { getErrorMessage } from '@/lib/errors';
import { Order } from '@/lib/types';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { cart, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [selectedWilaya, setSelectedWilaya] = useState<number>(25);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    wilaya_id: 25,
  });
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    if (cart && cart.items.length === 0) {
      router.push('/cart');
    }
  }, [cart, router]);

  if (!isMounted) return null;

  if (!cart || cart.items.length === 0) {
    return null;
  }

  const subtotal = parseFloat(cart.total);
  const shippingCost = getShippingCost(selectedWilaya);
  const FREE_SHIPPING_THRESHOLD = 10000;
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const finalShippingCost = isFreeShipping ? 0 : shippingCost;
  const total = subtotal + finalShippingCost;

  const handleWilayaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const wilayaId = parseInt(e.target.value);
    setSelectedWilaya(wilayaId);
    setFormData((prev) => ({ ...prev, wilaya_id: wilayaId }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const selectedWilayaData = wilayas.find((w) => w.id === selectedWilaya);
      const fullAddress = `${formData.shipping_address}, ${selectedWilayaData?.name}, Algeria`;

      const order = await ordersApi.create({
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        shipping_address: fullAddress,
        wilaya_id: selectedWilaya,
        items: cart.items.map((item) => ({
          product_id: item.product,
          product_name: item.product_name,
          product_price: item.product_price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
      });

      await clearCart();
      toast.success(t('checkout.success') || 'Order placed successfully!');
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(`order_email_${order.id}`, formData.customer_email);
      }
      setSuccessOrder(order);
      setLoading(false);
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(getErrorMessage(error, 'Failed to place order. Please try again.'));
      setLoading(false);
    }
  };

  const formatDA = (amount: number): string => `${Math.round(amount).toLocaleString()} DZD`;

  return (
    <div className="min-h-screen bg-sand">
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-10 pb-32 lg:pb-10">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1 text-gray-500 hover:text-navy text-sm mb-3"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            Back to cart
          </button>
          <h1 className="text-2xl md:text-4xl font-extrabold text-navy">Checkout</h1>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">
              <span className="material-symbols-outlined text-base">check</span>
            </div>
            <span className="text-sm font-medium text-navy hidden sm:inline">Cart</span>
          </div>
          <div className="w-8 md:w-12 h-0.5 bg-green-500" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center text-sm font-bold">
              2
            </div>
            <span className="text-sm font-medium text-navy hidden sm:inline">Details</span>
          </div>
          <div className="w-8 md:w-12 h-0.5 bg-gray-300" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-sm font-bold">
              3
            </div>
            <span className="text-sm font-medium text-gray-500 hidden sm:inline">Done</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
              {/* Contact Information */}
              <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-navy mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-camel-dark">contact_mail</span>
                  Contact Information
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.customer_email}
                    onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-navy focus:ring-2 focus:ring-navy/15 transition-all"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100">
                <h2 className="text-lg font-bold text-navy mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-camel-dark">local_shipping</span>
                  Shipping Address
                </h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.customer_name}
                        onChange={(e) =>
                          setFormData({ ...formData, customer_name: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-navy focus:ring-2 focus:ring-navy/15 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.customer_phone}
                        onChange={(e) =>
                          setFormData({ ...formData, customer_phone: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-navy focus:ring-2 focus:ring-navy/15 transition-all"
                        placeholder="+213..."
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Wilaya *
                    </label>
                    <select
                      required
                      value={selectedWilaya}
                      onChange={handleWilayaChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-navy focus:ring-2 focus:ring-navy/15 transition-all"
                    >
                      {wilayas.map((wilaya) => (
                        <option key={wilaya.id} value={wilaya.id}>
                          {wilaya.name} - {wilaya.shipping_cost} DZD
                        </option>
                      ))}
                    </select>
                    {isFreeShipping && (
                      <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm">check_circle</span>
                        Free shipping unlocked!
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Street Address *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={formData.shipping_address}
                      onChange={(e) =>
                        setFormData({ ...formData, shipping_address: e.target.value })
                      }
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-navy focus:ring-2 focus:ring-navy/15 transition-all resize-none"
                      placeholder="Street, building, apartment..."
                    />
                  </div>
                </div>
              </div>

              {/* Desktop Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="hidden lg:flex w-full py-4 bg-camel text-navy font-bold rounded-2xl hover:bg-camel-light transition-colors shadow-lg hover:shadow-xl items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-navy border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span className="material-symbols-outlined text-xl">lock</span>
                    Place Order - {formatDA(total)}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order Summary - Desktop */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-lg font-bold text-navy mb-4 pb-4 border-b border-gray-100">
                Order Summary
              </h2>

              <div className="space-y-3 mb-4 max-h-[280px] overflow-y-auto pr-2">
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
                        <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-semibold text-navy">{formatDA(itemTotal)}</p>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatDA(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    Shipping ({wilayas.find((w) => w.id === selectedWilaya)?.name})
                  </span>
                  <span className="font-medium">
                    {isFreeShipping ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      formatDA(shippingCost)
                    )}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-200 mt-4 pt-4">
                <div className="flex justify-between items-baseline">
                  <span className="text-lg font-bold text-navy">Total</span>
                  <span className="text-2xl font-extrabold text-navy">{formatDA(total)}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="material-symbols-outlined text-green-600 text-lg">
                    verified_user
                  </span>
                  100% Secure Checkout
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="material-symbols-outlined text-camel-dark text-lg">
                    local_shipping
                  </span>
                  Fast Delivery to All 58 Wilayas
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Bar - Mobile */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 p-4 shadow-2xl z-20">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-xl font-extrabold text-navy">{formatDA(total)}</p>
          </div>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 max-w-xs py-3.5 bg-camel text-navy font-bold rounded-2xl hover:bg-camel-light transition-colors shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-navy border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span className="material-symbols-outlined text-lg">lock</span>
                Place Order
              </>
            )}
          </button>
        </div>
      </div>

      {/* Order Success Modal with Tracking Token */}
      {successOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-gray-100 text-center relative overflow-hidden">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
              <span className="material-symbols-outlined text-4xl">check_circle</span>
            </div>

            <h3 className="text-2xl font-bold text-navy mb-2">Order Placed Successfully! 🎉</h3>
            <p className="text-gray-600 text-sm mb-6">
              Thank you for your order,{' '}
              <strong className="text-navy">{successOrder.customer_name}</strong>! Your order #
              {successOrder.id} has been received.
            </p>

            <div className="bg-navy/5 rounded-2xl p-4 mb-6 text-left border border-navy/10">
              <label className="block text-xs font-bold text-navy uppercase tracking-wider mb-1">
                Your Order Tracking Code:
              </label>
              <div className="flex items-center justify-between gap-2 bg-white p-3 rounded-xl border border-gray-200">
                <code className="text-sm font-mono font-bold text-navy break-all">
                  {successOrder.tracking_token}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    if (successOrder.tracking_token) {
                      navigator.clipboard.writeText(successOrder.tracking_token);
                      setCopied(true);
                      toast.success('Tracking code copied to clipboard!');
                      setTimeout(() => setCopied(false), 3000);
                    }
                  }}
                  className="px-3 py-1.5 bg-navy text-white text-xs font-semibold rounded-lg hover:bg-navy-light transition-colors shrink-0"
                >
                  {copied ? 'Copied!' : 'Copy Code'}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Save this code or click below to track your order anytime.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/track?token=${successOrder.tracking_token}`}
                className="flex-1 py-3.5 bg-navy text-white font-bold rounded-xl hover:bg-navy-light transition-colors text-sm flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">local_shipping</span>
                Track Order Now
              </Link>
              <Link
                href={`/order-confirmation/${successOrder.id}`}
                className="py-3.5 px-6 bg-gray-100 text-navy font-bold rounded-xl hover:bg-gray-200 transition-colors text-sm"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
