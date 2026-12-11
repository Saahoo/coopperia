'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface CategoryCard {
  slug: string;
  name: string;
  description: string;
}

export function CategoryShowcase() {
  const { locale } = useStore();
  const router = useRouter();

  // Category data - in production this would come from /api/categories
  const [categories, setCategories] = useState<CategoryCard[]>([
    { slug: 'showpieces', name: getT(locale, 'categories.showpieces') || 'Showpieces', description: getT(locale, 'categories.showpiecesDesc') || '' },
    { slug: 'dinnerware', name: getT(locale, 'categories.dinnerware') || 'Dinnerware', description: getT(locale, 'categories.dinnerwareDesc') || '' },
    { slug: 'serving-ware', name: getT(locale, 'categories.servingWare') || 'Serving Ware', description: getT(locale, 'categories.servingWareDesc') || '' },
    { slug: 'limited-editions', name: getT(locale, 'categories.limitedEditions') || 'Limited Editions', description: getT(locale, 'categories.limitedEditionsDesc') || '' },
  ]);

  return (
    <section id="categories" className="py-16 sm:py-20 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="font-playfair text-3xl font-bold sm:text-4xl">
            {getT(locale, 'categories.title')}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {getT(locale, 'categories.subtitle')}
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat, index) => (
            <motion.button
              key={cat.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              onClick={() => {
                router.push(`/${locale}/shop?category=${cat.slug}`);
              }}
              className={`group relative flex min-h-[180px] flex-col justify-end overflow-hidden rounded-lg p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${cat.slug === 'showpieces' ? 'bg-[#1a4a4a]' : cat.slug === 'dinnerware' ? 'bg-[#c4856a]' : cat.slug === 'serving-ware' ? 'bg-[#7a9a7a]' : 'bg-[#6b2d3e]'}`}
            >
              <span className="absolute right-3 top-3 text-5xl opacity-20 transition-opacity group-hover:opacity-40 text-white">
                {cat.slug === 'showpieces' ? '✦' : cat.slug === 'dinnerware' ? '◈' : cat.slug === 'serving-ware' ? '❖' : '★'}
              </span>

              <div className="relative z-10 text-left">
                <h3 className="font-playfair text-xl font-bold text-white">
                  {cat.name}
                </h3>
                {cat.description && (
                  <p className="mt-1.5 text-sm leading-relaxed opacity-80 text-white">
                    {cat.description}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-1 text-sm font-medium opacity-0 transition-all duration-300 group-hover:opacity-100 text-white">
                  <ArrowRight className="h-3.5 w-3.5" />
                  {getT(locale, 'products.viewDetails')}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
