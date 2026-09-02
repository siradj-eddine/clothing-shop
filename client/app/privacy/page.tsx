import { Metadata } from 'next';
import PrivacyClient from '@/components/privacy/PrivacyClient';

export const metadata: Metadata = {
  title: 'Privacy Policy | Brothers Shop',
  description:
    'Read Brothers Shop privacy policy. Learn how we protect your data and handle your information.',
  alternates: {
    canonical: 'https://clothing-shop-livid.vercel.app/privacy',
  },
  openGraph: {
    title: 'Privacy Policy | Brothers Shop',
    description: 'Learn how Brothers Shop protects your data and handles your information.',
    url: 'https://clothing-shop-livid.vercel.app/privacy',
    siteName: 'Brothers Shop',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Brothers Shop Privacy Policy',
      },
    ],
  },
};

export default function PrivacyPage() {
  return <PrivacyClient />;
}
