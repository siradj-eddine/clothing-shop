'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ordersApi } from '@/lib/api';
import { Order } from '@/lib/types';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

export default function OrderConfirmationPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id) {
      const email =
        typeof window !== 'undefined'
          ? sessionStorage.getItem(`order_email_${id}`) || undefined
          : undefined;
      ordersApi
        .getById(parseInt(id as string), email)
        .then(setOrder)
        .catch(() => router.push('/'))
        .finally(() => setLoading(false));
    }
  }, [id, router]);

  const formatDA = (amount: number): string => {
    return `${Math.round(amount)} DZD`;
  };

  const handleCopyToken = (token?: string) => {
    if (!token) return;
    navigator.clipboard.writeText(token);
    setCopied(true);
    toast.success(t('orderTracking.copied') || 'Copied to clipboard!');
    setTimeout(() => setCopied(false), 3000);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-20 px-4">
      <div className="max-w-3xl w-full mx-auto flex flex-col items-center">
        {/* Success Icon */}
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-8">
          <span
            className="material-symbols-outlined text-5xl text-primary"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            check_circle
          </span>
        </div>

        {/* Success Message */}
        <div className="text-center">
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-4">
            {t('orderConfirmation.thankYou')}
          </h1>
          <p className="font-body-lg text-body-lg text-secondary mb-2">
            {t('orderConfirmation.orderId')} #{order.id}
          </p>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            {t('orderConfirmation.orderReceived')}{' '}
            {t('orderConfirmation.confirmationEmail', { email: order.customer_email })}
          </p>
        </div>

        {/* Prominent Tracking Code Card */}
        {order.tracking_token && (
          <div className="w-full bg-primary/5 rounded-xl border border-primary/20 p-6 mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-primary uppercase tracking-wider block mb-1">
                {t('orderConfirmation.trackingCode')}
              </span>
              <code className="text-sm md:text-base font-mono font-bold text-on-surface bg-surface px-3 py-1.5 rounded border border-outline-variant/30 block">
                {order.tracking_token}
              </code>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleCopyToken(order.tracking_token)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-surface text-on-surface border border-outline-variant rounded-xl hover:bg-surface-container text-sm font-medium transition-all shadow-sm"
              >
                <span className="material-symbols-outlined text-lg">content_copy</span>
                {copied ? t('orderConfirmation.copied') : t('orderConfirmation.copyCode')}
              </button>
              <Link href={`/track?token=${order.tracking_token}`}>
                <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-xl hover:bg-primary-container text-sm font-medium transition-all shadow-sm">
                  <span className="material-symbols-outlined text-lg">local_shipping</span>
                  {t('orderConfirmation.trackOrderPage')}
                </button>
              </Link>
            </div>
          </div>
        )}

        {/* Order Details Card */}
        <div className="w-full bg-surface-container-lowest rounded-xl shadow-sm mt-8 overflow-hidden border border-outline-variant/30">
          <div className="p-8 md:p-10">
            <h2 className="font-title-lg text-title-lg text-on-surface mb-8">
              {t('orderConfirmation.orderSummary')}
            </h2>

            {/* Items List */}
            <div className="space-y-6">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <div className="w-20 h-24 rounded bg-surface-variant flex-shrink-0" />
                  <div className="flex-grow">
                    <h3 className="font-label-md text-label-md text-on-surface">
                      {item.product_name}
                    </h3>
                    <p className="font-body-md text-body-md text-secondary mt-1">
                      {item.size && `${item.size} / `}
                      {item.color && `${item.color} / `}
                      {t('cart.quantity')} {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-label-md text-label-md text-on-surface">
                      {formatDA(parseFloat(item.product_price) * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full h-px bg-outline-variant/30 my-8"></div>

            {/* Shipping & Totals */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-3">
                  {t('orderConfirmation.shippingAddress')}
                </h4>
                <p className="font-body-md text-body-md text-on-surface whitespace-pre-line">
                  {order.shipping_address}
                </p>
              </div>
              <div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">{t('cart.total')}</span>
                    <span className="font-bold">{formatDA(parseFloat(order.total))}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Action */}
          <div className="bg-surface-container-low px-8 py-6 flex justify-between items-center border-t border-outline-variant/20">
            <Link
              href="/track"
              className="flex items-center gap-2 text-primary font-medium hover:underline text-sm"
            >
              <span className="material-symbols-outlined text-[20px]">local_shipping</span>
              <span>{t('orderConfirmation.trackOrder')}</span>
            </Link>
            <Link href="/product">
              <button className="bg-primary text-on-primary font-label-md text-label-md px-6 py-2 rounded-full hover:bg-primary-container transition-all">
                {t('orderConfirmation.continueShopping')}
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
