import { Metadata } from 'next';
import { db } from '@/lib/db';
import { getTranslations } from 'next-intl/server';
import { ShopClient } from './ShopClient';

interface Props {
  searchParams: Promise<{
    category?: string;
    page?: string;
    sort?: string;
  }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const t = await getTranslations('products');
  
  return {
    title: t('title'),
    description: t('subtitle'),
  };
}

export default async function ShopPage({ searchParams }: Props) {
  const params = await searchParams;
  const t = await getTranslations('products');
  const category = params.category || 'all';
  const page = parseInt(params.page || '1');
  const sort = params.sort || 'newest';

  const categories = await db.category.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });

  return <ShopClient categories={categories} initialCategory={category} initialPage={page} initialSort={sort} t={t} />;
}