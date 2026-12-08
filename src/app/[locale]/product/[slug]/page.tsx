import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getTranslations } from 'next-intl/server';
import { ProductDetailClient } from './ProductDetailClient';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    include: { category: true },
  });

    if (!product) {
      return { title: 'Product Not Found' };
    }

  const t = await getTranslations('products');
  const title = `${product.name} | ${t('title')}`;

  return {
    title,
    description: product.shortDesc || product.description?.substring(0, 160) || '',
    openGraph: {
      title: product.name,
      description: product.shortDesc || product.description?.substring(0, 160) || '',
      images: product.images[0] || [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.shortDesc || product.description?.substring(0, 160) || '',
      images: product.images[0] || [],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;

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

  // Transform product to match expected interface
    const transformedProduct = {
      ...product,
      price: Number(product.price),
      originalPrice: product.originalPrice != null ? Number(product.originalPrice) : null,
      shortDesc: product.shortDesc || '',
      image: product.images[0] || '',
      inStock: product.stock > 0,
    };

    const transformedRelatedProducts = relatedProducts.map((p) => ({
      ...p,
      price: Number(p.price),
      originalPrice: p.originalPrice != null ? Number(p.originalPrice) : null,
      shortDesc: p.shortDesc || '',
      image: p.images[0] || '',
      inStock: p.stock > 0,
    }));

  return (
    <ProductDetailClient
      product={transformedProduct as any}
      relatedProducts={transformedRelatedProducts as any}
    />
  );
}