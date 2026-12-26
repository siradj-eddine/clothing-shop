import { Inter, Jost, Fraunces } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import QueryProvider from '@/providers/QueryProvider';
import Header from '@/components/common/Header';
import Footer from '@/components/common/Footer';
import I18nProvider from '@/providers/I18nProvider';
import RTLProvider from '@/components/RTLProvider';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  adjustFontFallback: false,
});
const jost = Jost({
  subsets: ['latin'],
  variable: '--font-jost',
  display: 'swap',
  adjustFontFallback: false,
});
const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  adjustFontFallback: false,
});

const SITE_URL = 'https://clothing-shop-livid.vercel.app';

// Default locale for SSR; client RTLProvider updates document direction after hydration
// After
const locale = 'en';
const isRTL = false;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Brothers Shop - Premium Men's Clothing in Algeria",
    template: '%s | Brothers Shop',
  },
  description:
    "Discover premium men's clothing at Brothers Shop. Quality t-shirts, jeans, jackets, and more. Free shipping across Algeria on orders over 10,000 DZD.",
  keywords: [
    "men's clothing Algeria",
    'premium clothing Algeria',
    't-shirts Algeria',
    'jeans Algeria',
    'jackets Algeria',
    "men's fashion Constantine",
    'Algerian clothing brand',
    'online clothing store Algeria',
    "men's fashion Algeria",
  ],
  authors: [{ name: 'Brothers Shop' }],
  creator: 'Brothers Shop',
  publisher: 'Brothers Shop',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: "Brothers Shop - Premium Men's Clothing",
    description:
      'Quality clothing for men in Algeria. Shop our collection of t-shirts, jeans, jackets, and more.',
    url: SITE_URL,
    siteName: 'Brothers Shop',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: "Brothers Shop - Premium Men's Clothing",
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Brothers Shop - Premium Men's Clothing",
    description: 'Quality clothing for men in Algeria. Shop our collection today.',
    images: ['/logo.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
  alternates: {
    canonical: SITE_URL,
    languages: {
      en: SITE_URL,
      ar: `${SITE_URL}?lang=ar`,
      fr: `${SITE_URL}?lang=fr`,
      'x-default': SITE_URL,
    },
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      'XKCC3-ZsXvIJiH9gSM_uHH_kGa5flvPLaSGnWMl9KR4',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#14213D',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={locale} dir={isRTL ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${inter.variable} ${jost.variable} ${fraunces.variable} font-sans`}
        suppressHydrationWarning
      >
        <GoogleAnalytics />
        <RTLProvider initialLocale={locale}>
          <I18nProvider>
            <QueryProvider>
              <CartProvider>
                <WishlistProvider>
                  <Header />
                  <main className="min-h-screen">{children}</main>
                  <Footer />
                  <Toaster position="top-right" />
                </WishlistProvider>
              </CartProvider>
            </QueryProvider>
          </I18nProvider>
        </RTLProvider>
      </body>
    </html>
  );
}
