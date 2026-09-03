// components/FaqStructuredData.tsx
// Server component that injects FAQPage JSON-LD for SEO.
// Content MUST match the visible FAQ in HomeClient.tsx exactly so Google
// can match the structured data to the rendered content for rich snippets.
const SITE_URL = 'https://clothing-shop-livid.vercel.app';

const faqs = [
  {
    question: 'How long does shipping take within Algeria?',
    answer:
      'Orders are delivered to all 58 wilayas within 24-72 hours via our courier partners. Algiers, Oran, Constantine, and other major cities typically receive orders in 24-48 hours. Remote wilayas may take up to 3 business days.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'We accept Cash on Delivery (COD) across all 58 wilayas — the most popular option in Algeria. Pay when your order arrives at your door. No advance payment required.',
  },
  {
    question: 'How do I track my order?',
    answer:
      'Once your order ships, you will receive a tracking link via SMS and email. You can also view real-time order status by entering your order number and email on our Order Tracking page.',
  },
  {
    question: 'What is your return and exchange policy?',
    answer:
      'We offer a 30-day hassle-free return policy. Items must be unworn, unwashed, and with original tags. We provide free size exchanges — order the wrong size and we will send the correct one at no extra shipping cost.',
  },
  {
    question: 'Do you ship to all 58 wilayas of Algeria?',
    answer:
      'Yes, we deliver to every wilaya in Algeria including Adrar, Tindouf, Illizi, and Tamanrasset. Free shipping is available on orders over 10,000 DZD.',
  },
  {
    question: 'How do I find the right size?',
    answer:
      'Each product page includes a detailed size guide with measurements in centimeters. If you are between sizes, we recommend ordering one size up. Our customer support team is also happy to help with sizing advice.',
  },
];

export default function FaqStructuredData() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
