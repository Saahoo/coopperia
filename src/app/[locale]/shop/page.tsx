import { Metadata } from 'next';
import { db } from '@/lib/db';
import { getTranslations } from 'next-intl/server';
import enMessages from '@/messages/en.json';
import trMessages from '@/messages/tr.json';
import { ShopClient } from './ShopClient';

// DB category slug -> messages key (some slugs differ from the message key casing).
const CATEGORY_KEY: Record<string, string> = {
  'showpieces': 'showpieces',
  'dinnerware': 'dinnerware',
  'serving-ware': 'servingWare',
  'limited-editions': 'limitedEditions',
};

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

  const categories = await db.category.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });

  // Resolve localized category filter labels; fall back to the DB name when a
  // category has no message (e.g. kitchenware).
  const messages = (locale === 'tr' ? trMessages : enMessages) as any;
  const categoryLabels: Record<string, string> = {};
  for (const cat of categories) {
    const key = CATEGORY_KEY[cat.slug] ?? cat.slug;
    const label = messages?.categories?.[key];
    categoryLabels[cat.slug] = typeof label === 'string' && label.length > 0 ? label : cat.name;
  }

  const category = search.category || 'all';
  const page = parseInt(search.page || '1');
  const sort = search.sort || 'newest';

  return (
    <ShopClient
      categories={categories}
      categoryLabels={categoryLabels}
      locale={locale}
      initialCategory={category}
      initialPage={page}
      initialSort={sort}
    />
  );
}