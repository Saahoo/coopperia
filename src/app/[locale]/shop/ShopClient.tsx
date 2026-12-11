'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { createT } from '@/i18n';
import { useC } from '@/lib/content-context';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ShopClientProps {
  categories: Category[];
  categoryLabels: Record<string, string>;
  locale: string;
  initialCategory: string;
  initialPage: number;
  initialSort: string;
}

export function ShopClient({ categories, categoryLabels, locale, initialCategory, initialPage, initialSort }: ShopClientProps) {
  const { activeSection, setActiveSection } = useStore();
  const t = createT(locale as any);
  const shopTitle = useC(locale, 'shop.catalog.title', 'products.title');
  const shopSubtitle = useC(locale, 'shop.catalog.subtitle', 'products.subtitle');
  const filterAllLabel = useC(locale, 'shop.catalog.filterAll', 'products.filterAll');
  const sortLabel = useC(locale, 'shop.catalog.sortLabel', 'products.sortBy');
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(initialPage);
  const [products, setProducts] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const filterOptions = [
    { value: 'all', label: filterAllLabel },
    ...categories.map((cat) => ({ value: cat.slug, label: categoryLabels[cat.slug] ?? cat.name })),
  ];

  const sortOptions = [
    { value: 'newest', labelKey: 'products.sortNewest' },
    { value: 'price-low', labelKey: 'products.sortPriceLow' },
    { value: 'price-high', labelKey: 'products.sortPriceHigh' },
  ];

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== 'all') params.set('category', categoryFilter);
      params.set('page', page.toString());
      params.set('limit', '12');
      params.set('sort', sort);
      
      const response = await fetch(`/api/products?${params.toString()}`);
      const data = await response.json();
      
      setProducts(data.products || []);
      setTotalPages(data.pagination?.totalPages || 0);
      setTotal(data.pagination?.total || 0);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter, sort, page]);

  const handleFilterChange = (value: string) => {
    setCategoryFilter(value);
    setPage(1);
    if (value !== 'all') {
      setActiveSection(value);
    } else {
      setActiveSection('shop');
    }
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const effectiveFilter = useMemo(() => {
    if (activeSection && activeSection !== 'home' && activeSection !== 'shop' && activeSection !== 'about' && activeSection !== 'contact') {
      return activeSection;
    }
    return categoryFilter;
  }, [activeSection, categoryFilter]);

  return (
    <section id="shop" className="py-16 sm:py-20 bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="font-playfair text-3xl font-bold sm:text-4xl">
            {shopTitle}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {shopSubtitle}
          </p>
        </motion.div>

        {/* Filters & Sort */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          {/* Category filter buttons */}
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((opt) => (
              <Button
                key={opt.value}
                variant={effectiveFilter === opt.value ? 'default' : 'outline'}
                size="sm"
                className="min-h-[40px]"
                onClick={() => handleFilterChange(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>

          {/* Sort dropdown */}
          <Select value={sort} onValueChange={(v) => setSort(v as any)}>
            <SelectTrigger className="w-full min-h-[44px] sm:w-[220px]">
              <SelectValue placeholder={sortLabel} />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {t(opt.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>

        {/* Product Grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="animate-pulse"
              >
                <div className="aspect-square bg-muted rounded-lg" />
                <div className="mt-3 h-4 bg-muted rounded w-3/4" />
                <div className="mt-2 h-4 bg-muted rounded w-1/2" />
              </motion.div>
            ))
          ) : products.length === 0 ? (
            <p className="mt-12 text-center text-muted-foreground col-span-full">
              {t('products.outOfStock')}
            </p>
          ) : (
            products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.nav
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="mt-10 flex items-center justify-center gap-2"
            aria-label="Pagination"
          >
            <Button
              variant="outline"
              size="icon"
              className="min-h-[44px] min-w-[44px]"
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              aria-label="Previous page"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Button>
            
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (page <= 3) {
                pageNum = i + 1;
              } else if (page >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = page - 2 + i;
              }
              
              return (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? 'default' : 'outline'}
                  size="icon"
                  className="min-h-[44px] min-w-[44px]"
                  onClick={() => handlePageChange(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
            
            <Button
              variant="outline"
              size="icon"
              className="min-h-[44px] min-w-[44px]"
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages}
              aria-label="Next page"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Button>
          </motion.nav>
        )}
      </div>
    </section>
  );
}