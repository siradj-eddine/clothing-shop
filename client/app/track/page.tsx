'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ordersApi } from '@/lib/api';
import { Order } from '@/lib/types';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

function TrackOrderContent() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialToken = searchParams.get('token') || '';

  const [tokenInput, setTokenInput] = useState(initialToken);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchOrderByToken = async (token: string) => {
    if (!token.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await ordersApi.track(token.trim());
      setOrder(data);
    } catch (err: any) {
      setOrder(null);
      toast.error(t('orderTracking.notFound') || 'Order not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialToken) {
      fetchOrderByToken(initialToken);
    }
  }, [initialToken]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    router.push(`/track?token=${encodeURIComponent(tokenInput.trim())}`);
    fetchOrderByToken(tokenInput.trim());
  };

  const handleCopyToken = (token?: string) => {
    if (!token) return;
    navigator.clipboard.writeText(token);
    setCopied(true);
    toast.success(t('orderTracking.copied') || 'Copied to clipboard!');
    setTimeout(() => setCopied(false), 3000);
  };

  const formatDA = (amount: number): string => {
    return `${Math.round(amount)} DZD`;
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20';
      case 'delivered':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20';
      case 'cancelled':
        return 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20';
      default:
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20';
    }
  };

  const getStatusText = (status: string) => {
    const key = `orderTracking.statuses.${status.toLowerCase()}`;
    const translated = t(key);
    return translated !== key ? translated : status.toUpperCase();
  };

  return (
    <div className="min-h-screen bg-surface py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
            <span className="material-symbols-outlined text-3xl">local_shipping</span>
          </div>
          <h1 className="text-3xl font-display font-bold text-on-surface mb-2">
            {t('orderTracking.title')}
          </h1>
          <p className="text-body-lg text-secondary max-w-lg mx-auto">
            {t('orderTracking.subtitle')}
          </p>
        </div>

        {/* Tracking Input Form */}
        <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/30 p-6 md:p-8 mb-8">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-secondary">
                <span className="material-symbols-outlined text-xl">vpn_key</span>
              </span>
              <input
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder={t('orderTracking.placeholder')}
                className="w-full pl-12 pr-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-on-surface placeholder:text-secondary focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all font-body-md"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center px-6 py-3 bg-primary text-on-primary font-label-lg rounded-xl hover:bg-primary-container transition-all shadow-sm disabled:opacity-50"
            >
              {loading ? (
                <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-on-primary"></span>
              ) : (
                t('orderTracking.button')
              )}
            </button>
          </form>
        </div>

        {/* Order Details Result */}
        {order && (
          <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/30 overflow-hidden transition-all">
            {/* Status Banner */}
            <div className="bg-surface-container-low px-6 py-5 border-b border-outline-variant/20 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-secondary">
                  {t('orderTracking.orderId')}{' '}
                  <span className="font-semibold text-on-surface">#{order.id}</span>
                </p>
                <p className="text-xs text-secondary mt-0.5">
                  {t('orderTracking.orderDate')}: {new Date(order.created_at).toLocaleDateString()}
                </p>
              </div>
              <div
                className={`px-4 py-1.5 rounded-full border text-sm font-medium uppercase tracking-wider ${getStatusBadge(order.status)}`}
              >
                {getStatusText(order.status)}
              </div>
            </div>

            {/* Tracking Code Section */}
            {order.tracking_token && (
              <div className="px-6 py-4 bg-primary/5 border-b border-primary/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-primary uppercase tracking-wider block">
                    {t('orderTracking.trackingCode')}
                  </span>
                  <code className="text-sm font-mono text-on-surface bg-surface px-2 py-1 rounded border border-outline-variant/30 mt-1 inline-block">
                    {order.tracking_token}
                  </code>
                </div>
                <button
                  onClick={() => handleCopyToken(order.tracking_token)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-surface text-on-surface border border-outline-variant rounded-lg hover:bg-surface-container text-xs font-medium transition-all"
                >
                  <span className="material-symbols-outlined text-base">content_copy</span>
                  {copied ? t('orderTracking.copied') : t('orderTracking.copyCode')}
                </button>
              </div>
            )}

            {/* Coupon Code Section (if paid / available) */}
            {order.coupon_code && (
              <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider block">
                    🎁 Your 10% Off Next Order Coupon
                  </span>
                  <code className="text-base font-mono font-bold text-emerald-900 bg-white px-3 py-1 rounded border border-emerald-300 mt-1 inline-block">
                    {order.coupon_code}
                  </code>
                </div>
                <button
                  onClick={() => handleCopyToken(order.coupon_code)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white text-emerald-900 border border-emerald-300 rounded-lg hover:bg-emerald-100 text-xs font-medium transition-all"
                >
                  <span className="material-symbols-outlined text-base">content_copy</span>
                  {copied ? t('orderTracking.copied') : t('orderTracking.copyCode')}
                </button>
              </div>
            )}

            {/* Content Body */}
            <div className="p-6 md:p-8 space-y-8">
              {/* Items List */}
              <div>
                <h3 className="text-lg font-title-lg text-on-surface mb-4">
                  {t('orderTracking.orderSummary')}
                </h3>
                <div className="divide-y divide-outline-variant/20">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-14 bg-surface-container-high rounded flex items-center justify-center text-secondary">
                          <span className="material-symbols-outlined text-xl">checkroom</span>
                        </div>
                        <div>
                          <h4 className="font-label-md text-on-surface">{item.product_name}</h4>
                          <p className="text-sm text-secondary">
                            {item.size && `${item.size} / `}
                            {item.color && `${item.color} / `}
                            Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-label-md text-on-surface">
                        {formatDA(parseFloat(item.product_price) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="h-px bg-outline-variant/20"></div>

              {/* Shipping Address & Totals */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2">
                    {t('orderTracking.shippingAddress')}
                  </h4>
                  <p className="text-sm text-on-surface whitespace-pre-line leading-relaxed">
                    {order.shipping_address}
                  </p>
                  <p className="text-xs text-secondary mt-2">
                    {t('orderTracking.customer')}:{' '}
                    <span className="text-on-surface font-medium">{order.customer_name}</span>
                  </p>
                </div>

                <div className="space-y-2 bg-surface-container-low p-4 rounded-xl">
                  {order.subtotal && (
                    <div className="flex justify-between text-sm text-secondary">
                      <span>{t('orderTracking.subtotal')}</span>
                      <span>{formatDA(parseFloat(order.subtotal))}</span>
                    </div>
                  )}
                  {order.shipping_cost && (
                    <div className="flex justify-between text-sm text-secondary">
                      <span>{t('orderTracking.shipping')}</span>
                      <span>{formatDA(parseFloat(order.shipping_cost))}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-on-surface pt-2 border-t border-outline-variant/20">
                    <span>{t('orderTracking.total')}</span>
                    <span>{formatDA(parseFloat(order.total))}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="bg-surface-container-low px-6 py-4 border-t border-outline-variant/20 flex justify-between items-center">
              <Link
                href="/"
                className="text-sm text-primary font-medium hover:underline inline-flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-lg">arrow_back</span>
                {t('orderTracking.backToHome')}
              </Link>
              <button
                onClick={() => {
                  setOrder(null);
                  setTokenInput('');
                  router.push('/track');
                }}
                className="text-sm text-secondary hover:text-on-surface font-medium"
              >
                {t('orderTracking.trackAnother')}
              </button>
            </div>
          </div>
        )}

        {searched && !order && !loading && (
          <div className="text-center py-12 bg-surface-container-lowest rounded-2xl border border-outline-variant/30">
            <span className="material-symbols-outlined text-4xl text-secondary mb-2">
              search_off
            </span>
            <p className="text-body-md text-secondary">{t('orderTracking.notFound')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
