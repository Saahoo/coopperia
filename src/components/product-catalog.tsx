'use client'

import { useState, useEffect, useMemo } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { ProductCard } from './product-card';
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

type SortOption = 'newest' | 'price-low' | 'price-high';
type CategoryFilter = 'all' | 'showpieces' | 'dinnerware' | 'serving-ware' | 'limited-editions';

const filterOptions: { value: CategoryFilter; labelKey: string }[] = [
  { value: 'all', labelKey: 'products.filterAll' },
  { value: 'showpieces', labelKey: 'categories.showpieces' },
  { value: 'dinnerware', labelKey: 'categories.dinnerware' },
  { value: 'serving-ware', labelKey: 'categories.servingWare' },
  { value: 'limited-editions', labelKey: 'categories.limitedEditions' },
];

const sortOptions: { value: SortOption; labelKey: string }[] = [
  { value: 'newest', labelKey: 'products.sortNewest' },
  { value: 'price-low', labelKey: 'products.sortPriceLow' },
  { value: 'price-high', labelKey: 'products.sortPriceHigh' },
];

interface Product {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  price: number;
  originalPrice: number | null;
  images: string[];
  category: { name: string; slug: string };
  isFeatured: boolean;
  stock: number;
}

export function ProductCatalog() {
  const { locale, activeSection, setActiveSection } = useStore();
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>(
    activeSection && activeSection !== 'home' && activeSection !== 'shop' && activeSection !== 'about' && activeSection !== 'contact'
      ? (activeSection as CategoryFilter)
      : 'all'
  );
  const [sort, setSort] = useState<SortOption>('newest');
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  // Sync with store activeSection
  const effectiveFilter = useMemo(() => {
    if (
      activeSection &&
      activeSection !== 'home' &&
      activeSection !== 'shop' &&
      activeSection !== 'about' &&
      activeSection !== 'contact'
    ) {
      return activeSection as CategoryFilter;
    }
    return categoryFilter;
  }, [activeSection, categoryFilter]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (effectiveFilter !== 'all') params.set('category', effectiveFilter);
      params.set('page', page.toString());
      params.set('limit', '8');
      params.set('sort', sort);
      
      const response = await fetch(`/api/products?${params.toString()}`);
      const data = await response.json();
      
      setProducts(data.products || []);
      setTotalPages(data.pagination?.totalPages || 0);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initial data fetch; the new React lint rule flags the synchronous state
    // updates inside the async fetcher, which is the intended pattern here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
  }, [effectiveFilter, sort, page]);

  const handleFilterChange = (value: string) => {
    const v = value as CategoryFilter;
    setCategoryFilter(v);
    setPage(1);
    if (v !== 'all') {
      setActiveSection(v);
    } else {
      setActiveSection('shop');
    }
  };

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
            {getT(locale, 'products.title')}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {getT(locale, 'products.subtitle')}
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
                {getT(locale, opt.labelKey)}
              </Button>
            ))}
          </div>

          {/* Sort dropdown */}
          <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
            <SelectTrigger className="w-full min-h-[44px] sm:w-[220px]">
              <SelectValue placeholder={getT(locale, 'products.sortBy')} />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {getT(locale, opt.labelKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>

        {/* Product Grid */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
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
              {getT(locale, 'products.outOfStock')}
            </p>
          ) : (
            products.map((product, index) => (
              <ProductCard key={product.id} product={product as any} index={index} />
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
              onClick={() => setPage(page - 1)}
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
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
            
            <Button
              variant="outline"
              size="icon"
              className="min-h-[44px] min-w-[44px]"
              onClick={() => setPage(page + 1)}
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