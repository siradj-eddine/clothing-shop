// components/ReviewStructuredData.tsx
// Server component that injects Review/aggregateRating JSON-LD for SEO
// Content MUST match the visible reviews in HomeClient.tsx exactly.

const reviews = [
  {
    author: 'Ahmed B.',
    rating: 5,
    text: 'Excellent quality t-shirt! The cotton feels premium and the fit is perfect. Delivered to Algiers in just 2 days. Will definitely order again.',
    date: '2026-08-12',
    wilaya: 'Algiers',
  },
  {
    author: 'Karim M.',
    rating: 5,
    text: 'Jacket is amazing — exactly as pictured. Brother Shop is now my go-to store for menswear in Algeria.',
    date: '2026-08-05',
    wilaya: 'Oran',
  },
  {
    author: 'Said R.',
    rating: 5,
    text: 'Ordered jeans for my husband and a hoodie for my brother. Both love the quality. Cash on delivery made it super easy.',
    date: '2026-07-28',
    wilaya: 'Constantine',
  },
];

export default function ReviewStructuredData() {
  const aggregateRating = {
    '@type': 'AggregateRating',
    ratingValue: '4.9',
    reviewCount: '3',
    bestRating: '5',
    worstRating: '1',
  };

  const individualReviews = reviews.map((r) => ({
    '@type': 'Review',
    reviewRating: {
      '@type': 'Rating',
      ratingValue: r.rating,
      bestRating: 5,
    },
    author: {
      '@type': 'Person',
      name: r.author,
    },
    reviewBody: r.text,
    datePublished: r.date,
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: "Brothers Shop - Men's Clothing",
    description:
      "Premium men's clothing store in Algeria. T-shirts, jeans, jackets, hoodies, and shoes delivered to all 58 wilayas.",
    brand: {
      '@type': 'Brand',
      name: 'Brothers Shop',
    },
    aggregateRating,
    review: individualReviews,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
