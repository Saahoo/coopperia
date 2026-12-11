'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { formatPrice } from '@/lib/format';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import type { Product } from '@/lib/store';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const pathname = usePathname();
  const locale = pathname === '/tr' || pathname.startsWith('/tr/') ? 'tr' : 'en';
  const { addToCart } = useStore();

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;

  const productName = product.nameEn && product.nameTr
    ? product[locale === 'tr' ? 'nameTr' : 'nameEn'] || product.name
    : product.name;

  const productShortDesc = product.shortDescEn && product.shortDescTr
    ? product[locale === 'tr' ? 'shortDescTr' : 'shortDescEn'] || product.shortDesc
    : product.shortDesc;

  const productImage = product.image || product.images[0] || '';

  const isInStock = product.inStock !== undefined ? product.inStock : product.stock > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative min-w-0"
    >
      <Link
        href={`/${locale}/product/${product.slug}`}
        className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <div className="overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 group-hover:shadow-lg">
          {/* Image area with category color */}
          <div className="relative aspect-square overflow-hidden">
            <img
              src={productImage}
              alt={productName}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Sale badge */}
            {hasDiscount && (
              <Badge className="absolute top-2 left-2 bg-red-600 text-white">
                -{discountPercent}%
              </Badge>
            )}
            {/* Out of stock overlay */}
            {!isInStock && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <span className="rounded-md bg-white/90 px-3 py-1.5 text-sm font-semibold text-foreground">
                  {getT(locale, 'products.outOfStock')}
                </span>
              </div>
            )}
          </div>
          <div className="p-3 sm:p-4">
            <h3 className="font-playfair text-base font-semibold leading-tight line-clamp-1 sm:text-lg">
              {productName}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2 sm:text-sm">
              {productShortDesc}
            </p>
            <div className="mt-2 flex items-center justify-between pr-8 sm:mt-3 sm:pr-12">
              <div className="flex items-baseline gap-2">
                <span className="text-base font-bold text-primary sm:text-lg">
                  {formatPrice(product.price, locale)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through">
                    {formatPrice(product.originalPrice!, locale)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="absolute bottom-2 right-2 z-10 h-7 w-7 bg-background/90 backdrop-blur sm:bottom-3 sm:right-3 sm:h-8 sm:w-8"
        onClick={(e) => {
          e.stopPropagation();
          addToCart(product);
          toast.success(getT(locale, 'toast.addedToCart'));
        }}
        aria-label="Add to cart"
      >
        <ShoppingCart className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}