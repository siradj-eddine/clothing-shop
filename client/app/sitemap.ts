import { MetadataRoute } from 'next';

const baseUrl = 'https://clothing-shop-livid.vercel.app';

async function getProducts(page: number = 1, pageSize: number = 100): Promise<any[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://clothing-shop-api.onrender.com';
    const res = await fetch(`${apiUrl}/api/products/?page=${page}&page_size=${pageSize}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.results || data || [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    {
      url: `${baseUrl}/product`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    { url: `${baseUrl}/faqs`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    {
      url: `${baseUrl}/size-guide`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/shipping-returns`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  // Dynamically fetch all products with pagination
  const allProducts: any[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const products = await getProducts(page, 100);
    if (products.length === 0) {
      hasMore = false;
    } else {
      allProducts.push(...products);
      page++;
      // Safety limit: prevent infinite loops; remove or increase as needed
      if (page > 50) {
        hasMore = false;
        console.error('Sitemap stopped at page 50 — product count may be incomplete');
      }
    }
  }

  const productPages: MetadataRoute.Sitemap = allProducts.map((product: any) => ({
    url: `${baseUrl}/product/${product.slug}`,
    lastModified: new Date(product.updated_at || Date.now()),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [...staticPages, ...productPages];
}
