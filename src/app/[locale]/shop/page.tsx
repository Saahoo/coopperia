import { Metadata } from 'next';
import { db } from '@/lib/db';
import { getTranslations } from 'next-intl/server';
import { ShopClient } from './ShopClient';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    category?: string;
    page?: string;
    sort?: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'products' });

  return {
    title: t('title'),
    description: t('subtitle'),
  };
}

export default async function ShopPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const search = await searchParams;
  const t = await getTranslations({ locale, namespace: 'products' });

  const category = search.category || 'all';
  const page = parseInt(search.page || '1');
  const sort = search.sort || 'newest';

  const categories = await db.category.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });

  return <ShopClient categories={categories} initialCategory={category} initialPage={page} initialSort={sort} t={t} />;
}