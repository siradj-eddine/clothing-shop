import { Metadata } from 'next';
import ShippingReturnsClient from '@/components/shipping-returns/ShippingReturnsClient';

export const metadata: Metadata = {
  title: 'Shipping & Returns | Brothers Shop',
  description:
    'Learn about Brothers Shop shipping policy and returns. Free shipping on orders over 10,000 DZD in Algeria.',
  alternates: {
    canonical: 'https://clothing-shop-livid.vercel.app/shipping-returns',
  },
  openGraph: {
    title: 'Shipping & Returns | Brothers Shop',
    description:
      'Free shipping on orders over 10,000 DZD across Algeria. 30-day hassle-free returns. Fast delivery to all 58 wilayas.',
    url: 'https://clothing-shop-livid.vercel.app/shipping-returns',
    siteName: 'Brothers Shop',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Brothers Shop Shipping & Returns',
      },
    ],
  },
};

export default function ShippingReturnsPage() {
  return <ShippingReturnsClient />;
}
