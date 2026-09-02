import { Metadata } from 'next';
import SizeGuideClient from '@/components/size-guide/SizeGuideClient';

export const metadata: Metadata = {
  title: 'Size Guide | Brothers Shop',
  description:
    'Find your perfect fit with Brothers Shop size guide. Measurements for chest, waist, and hip sizes.',
  alternates: {
    canonical: 'https://clothing-shop-livid.vercel.app/size-guide',
  },
  openGraph: {
    title: 'Size Guide | Brothers Shop',
    description:
      'Find your perfect fit with our detailed size chart. Measurements for chest, waist, and hip.',
    url: 'https://clothing-shop-livid.vercel.app/size-guide',
    siteName: 'Brothers Shop',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Brothers Shop Size Guide',
      },
    ],
  },
};

export default function SizeGuidePage() {
  return <SizeGuideClient />;
}
