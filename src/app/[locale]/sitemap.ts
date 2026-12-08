import { MetadataRoute } from 'next';
import { db } from '@/lib/db';
import { routing } from '@/i18n/routing';

const locales = routing.locales;
const defaultLocale = routing.defaultLocale;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://coopperia.art';

  // Static pages
  const staticPages = [
    '',
    '/shop',
    '/about',
    '/contact',
    '/cart',
    '/checkout',
    '/login',
    '/register',
    '/account',
    '/account/orders',
    '/account/profile',
    '/account/addresses',
  ];

  const staticUrls = staticPages.flatMap((page) =>
    locales.map((locale) => ({
      url: `${baseUrl}/${locale}${page}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: page === '' ? 1 : 0.8,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [l, `${baseUrl}/${l}${page}`])
        ),
      },
    }))
  );

  // Try to fetch dynamic pages from database
  let productUrls: MetadataRoute.Sitemap = [];
  let categoryUrls: MetadataRoute.Sitemap = [];

  try {
    // Product pages
    const products = await db.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });

    productUrls = products.flatMap((product) =>
      locales.map((locale) => ({
        url: `${baseUrl}/${locale}/product/${product.slug}`,
        lastModified: product.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${baseUrl}/${l}/product/${product.slug}`])
          ),
        },
      }))
    );

    // Category pages
    const categories = await db.category.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });

    categoryUrls = categories.flatMap((category) =>
      locales.map((locale) => ({
        url: `${baseUrl}/${locale}/shop?category=${category.slug}`,
        lastModified: category.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.6,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [l, `${baseUrl}/${l}/shop?category=${category.slug}`])
          ),
        },
      }))
    );
  } catch (error) {
    // Database not available during build - skip dynamic URLs
    console.warn('Database not available for sitemap generation, skipping dynamic URLs');
  }

  return [...staticUrls, ...productUrls, ...categoryUrls];
}