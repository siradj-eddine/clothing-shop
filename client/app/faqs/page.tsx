import { Metadata } from 'next';
import FaqsClient from '@/components/faqs/FaqsClient';

export const metadata: Metadata = {
  title: 'FAQs | Brothers Shop',
  description:
    'Frequently asked questions about Brothers Shop. Find answers about shipping, returns, sizing, and more.',
  alternates: {
    canonical: 'https://clothing-shop-livid.vercel.app/faqs',
  },
  openGraph: {
    title: 'Frequently Asked Questions | Brothers Shop',
    description:
      'Answers about shipping, returns, sizing, and more. Browse our FAQs for quick help.',
    url: 'https://clothing-shop-livid.vercel.app/faqs',
    siteName: 'Brothers Shop',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: "Brothers Shop - Premium Men's Clothing FAQ",
      },
    ],
  },
};

export default function FaqsPage() {
  return <FaqsClient />;
}
