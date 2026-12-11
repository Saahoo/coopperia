'use client';

import { useStore } from '@/lib/store';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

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

  return (
    <div className="mt-8">
      {!isLoading && categories.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 p-0"
              aria-label={getT(locale, 'categories.filterBy')}
            >
              <ArrowDown className="h-5 w-5 text-primary" />
              <span className="sr-only">{getT(locale, 'categories.filterBy')}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-64 rounded-lg border border-border bg-card p-4 shadow-lg"
          >
            <DropdownMenuLabel className="text-sm font-medium text-muted-foreground mb-3">
              {getT(locale, 'categories.collection')}
            </DropdownMenuLabel>
            <div className="space-y-1 text-sm">
              {categories.map((cat) => (
                <DropdownMenuItem
                  key={cat.slug || cat.name}
                  onClick={() => {
                    setActiveSection('shop');
                    router.push(`/${locale}/shop?category=${cat.slug || ''}`);
                  }}
                  className={locale === 'tr' ? (category === (cat.slug || '') ? 'font-medium text-primary' : '') : category === (cat.slug || '') ? 'font-medium text-primary' : ''}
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
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 p-0"
            onClick={() => router.push(`/${locale}/shop`)}
            aria-label={getT(locale, 'categories.collection')}
          >
            <ArrowDown className="h-5 w-5 text-primary" />
            <span className="sr-only">{getT(locale, 'categories.collection')}</span>
          </Button>
          <span className="text-sm font-medium text-muted-foreground">
            {getT(locale, 'categories.collection')}
          </span>
        </div>
      )}
    </div>
  );
}
