// components/FaqStructuredData.tsx
// Server component that injects FAQPage JSON-LD for SEO
import en from '../public/locales/en/common.json';

export default function FaqStructuredData() {
  const faqs = [
    { question: en.faq.q1, answer: en.faq.a1 },
    { question: en.faq.q2, answer: en.faq.a2 },
    { question: en.faq.q3, answer: en.faq.a3 },
    { question: en.faq.q4, answer: en.faq.a4 },
    { question: en.faq.q5, answer: en.faq.a5 },
    { question: en.faq.q6, answer: en.faq.a6 },
  ];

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
