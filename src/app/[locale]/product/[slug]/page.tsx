import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getTranslations } from 'next-intl/server';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ProductDetailClient } from './ProductDetailClient';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

const LOCALES = ['en', 'tr'] as const;

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!LOCALES.includes(locale as (typeof LOCALES)[number])) {
    return { title: 'Product Not Found' };
  }

  const product = await db.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) {
    return { title: 'Product Not Found' };
  }

  const t = await getTranslations({ locale, namespace: 'products' });
  const title = `${product.name} | ${t('title')}`;
  const description = product.shortDesc || product.description?.substring(0, 160) || '';
  const image = product.images[0];

  return {
    title,
    description,
    openGraph: {
      title: product.name,
      description,
      images: image ? [image] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description,
      images: image ? [image] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!LOCALES.includes(locale as (typeof LOCALES)[number])) {
    notFound();
  }

  const product = await db.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) {
    notFound();
  }

  // Get related products
  const relatedProducts = await db.product.findMany({
    where: {
      categoryId: product.categoryId,
      id: { not: product.id },
      isActive: true,
    },
    take: 4,
    include: {
      category: true,
    },
  });

  // Transform product to match the client component interface.
    // Convert Prisma Decimals to plain numbers so Next.js can serialize them
    // to client components without warnings/data loss.
    const transformedProduct = {
      ...product,
      price: Number(product.price),
      originalPrice: product.originalPrice != null ? Number(product.originalPrice) : null,
      weight: product.weight != null ? Number(product.weight) : null,
      shortDesc: product.shortDesc || '',
      description: product.description || product.shortDesc || '',
      image: product.images[0] || '',
      inStock: product.stock > 0,
    };

    const transformedRelatedProducts = relatedProducts.map((p) => ({
      ...p,
      price: Number(p.price),
      originalPrice: p.originalPrice != null ? Number(p.originalPrice) : null,
      weight: p.weight != null ? Number(p.weight) : null,
      shortDesc: p.shortDesc || '',
      description: p.description || p.shortDesc || '',
      image: p.images[0] || '',
      inStock: p.stock > 0,
    }));

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <ProductDetailClient
          product={transformedProduct as any}
          relatedProducts={transformedRelatedProducts as any}
          locale={locale}
        />
      </main>
      <Footer />
    </div>
  );
}