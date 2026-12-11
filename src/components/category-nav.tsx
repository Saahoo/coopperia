'use client';

import { useStore } from '@/lib/store';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { motion } from 'framer-motion';
import { ArrowDown, ChevronDown } from 'lucide-react';

export function CategoryNav() {
  const { locale } = useStore();
  const { activeSection, setActiveSection } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get('category') || 'all';

  // Fetch categories from API
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => {
        setCategories(data || []);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const categoryLabels: Record<string, string> = {
    showpieces: getT(locale, 'categories.showpieces') || 'Showpieces',
    dinnerware: getT(locale, 'categories.dinnerware') || 'Dinnerware',
    'serving-ware': getT(locale, 'categories.servingWare') || 'Serving Ware',
    'limited-editions': getT(locale, 'categories.limitedEditions') || 'Limited Editions',
  };

  const collectionLabel = getT(locale, 'categories.collection') || getT(locale, 'categories.title') || 'Our Collections';

  return (
    <section id="collections" className="scroll-mt-24 py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-playfair text-2xl font-bold sm:text-3xl">
              {getT(locale, 'categories.title')}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {getT(locale, 'categories.subtitle')}
            </p>
          </div>

          {!isLoading && categories.length > 0 ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 font-medium min-h-[44px]"
                  aria-label={collectionLabel}
                >
                  <ArrowDown className="h-4 w-4 text-primary" />
                  {collectionLabel}
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-64 rounded-lg border border-border bg-card p-4 shadow-lg"
              >
                <DropdownMenuLabel className="text-sm font-medium text-muted-foreground mb-3">
                  {getT(locale, 'categories.collection') || 'Browse categories'}
                </DropdownMenuLabel>
                <div className="space-y-1 text-sm">
                  {categories.map((cat) => (
                    <DropdownMenuItem
                      key={cat.slug || cat.name}
                      onClick={() => {
                        setActiveSection('shop');
                        router.push(`/${locale}/shop?category=${cat.slug || ''}`);
                      }}
                      className={category === (cat.slug || '') ? 'font-medium text-primary' : ''}
                    >
                      {categoryLabels[cat.slug] || cat.name}
                    </DropdownMenuItem>
                  ))}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    setActiveSection('shop');
                    router.push(`/${locale}/shop?category=all`);
                  }}
                  className={category === 'all' ? 'font-medium text-primary' : ''}
                >
                  {getT(locale, 'products.filterAll')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="outline"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 font-medium min-h-[44px]"
              onClick={() => router.push(`/${locale}/shop`)}
              aria-label={collectionLabel}
            >
              <ArrowDown className="h-4 w-4 text-primary" />
              {collectionLabel}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
