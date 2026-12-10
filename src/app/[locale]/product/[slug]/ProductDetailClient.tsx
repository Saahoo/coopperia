'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { formatPrice, getCategoryName } from '@/lib/format';
import { t as getT } from '@/i18n';
import type { Product } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  ShoppingCart,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  Share2,
  Link2,
  Check,
  Sparkles,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { toast } from 'sonner';

interface ProductDetailClientProps {
  product: Product & {
    category: { name: string; slug: string };
  };
  relatedProducts: Array<Product & { category: { name: string; slug: string } }>;
  locale: string;
}

export function ProductDetailClient({
  product,
  relatedProducts,
  locale,
}: ProductDetailClientProps) {
  const { addToCart } = useStore();
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [linkCopied, setLinkCopied] = useState(false);

  const images = product.images?.length ? product.images : product.image ? [product.image] : [];
  const mainImage = images[currentImage] || '';
  const hasDiscount = !!product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
    : 0;
  const isInStock = product.stock > 0;
  const description = product.description || product.shortDesc || '';

  const nextImage = () => {
    if (images.length > 1) setCurrentImage((prev) => (prev + 1) % images.length);
  };
  const prevImage = () => {
    if (images.length > 1) setCurrentImage((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(getT(locale, 'toast.addedToCart'));
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      toast.success(getT(locale, 'products.linkCopied'));
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: product.shortDesc || '',
          url: window.location.href,
        });
        return;
      } catch {
        // User cancelled or sharing failed; fall through to copy link.
      }
    }
    await copyLink();
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <li>
            <Link href={`/${locale}`} className="hover:text-foreground">
              {getT(locale, 'common.home')}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href={`/${locale}/shop`} className="hover:text-foreground">
              {getT(locale, 'products.shop')}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="max-w-xs truncate text-foreground">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Gallery */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="relative aspect-square bg-muted">
            {mainImage ? (
              <img
                src={mainImage}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-300"
              />
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
                {product.name}
              </div>
            )}
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full bg-background/80 p-2 transition-colors hover:bg-background"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-full bg-background/80 p-2 transition-colors hover:bg-background"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
            {images.length > 1 && (
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                {images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`h-2 min-w-[16px] rounded-full transition-all ${i === currentImage ? 'w-6 bg-primary' : 'w-2 bg-white/60'}`}
                    aria-label={`Image ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentImage(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded border-2 transition-all ${i === currentImage ? 'border-primary' : 'border-transparent hover:border-border'}`}
                  aria-label={`Thumbnail ${i + 1}`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col">
          <Badge variant="secondary" className="w-fit">
            {getCategoryName(product.category, locale)}
          </Badge>
          <h1 className="mt-3 font-playfair text-3xl font-bold leading-tight sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-primary">
              {formatPrice(product.price, locale)}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  {formatPrice(product.originalPrice!, locale)}
                </span>
                <Badge variant="destructive">-{discountPercent}%</Badge>
              </>
            )}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {product.shortDesc || description}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            {isInStock ? (
              <Badge variant="secondary">{getT(locale, 'products.inStock')}</Badge>
            ) : (
              <Badge variant="destructive">{getT(locale, 'products.outOfStock')}</Badge>
            )}
            {isInStock && (
              <span className="text-muted-foreground">
                {product.stock} {getT(locale, 'products.inStock').toLowerCase()}
              </span>
            )}
          </div>

          <Separator className="my-6" />
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center rounded-lg border border-border">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-r-none min-h-[44px] min-w-[44px]"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span
                className="flex h-11 w-12 items-center justify-center border-x border-border text-sm font-medium"
                aria-live="polite"
              >
                {quantity}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-l-none min-h-[44px] min-w-[44px]"
                onClick={() => setQuantity(Math.min(quantity + 1, product.stock))}
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <Button
              type="button"
              size="lg"
              className="min-h-[48px] flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleAddToCart}
              disabled={!isInStock}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              {getT(locale, 'products.addToCart')}
            </Button>
          </div>
          {!isInStock && (
            <p className="mt-2 text-sm text-muted-foreground">
              {getT(locale, 'products.outOfStock')}
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs">
              <Sparkles className="h-4 w-4 shrink-0 text-primary" />
              <span>{getT(locale, 'products.trustHandcrafted')}</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs">
              <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
              <span>{getT(locale, 'products.secureCheckout')}</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs">
              <RotateCcw className="h-4 w-4 shrink-0 text-primary" />
              <span>{getT(locale, 'products.easyReturns')}</span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {getT(locale, 'products.shareProduct')}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={handleShare}
              aria-label="Share"
            >
              <Share2 className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={copyLink}
              aria-label="Copy link"
            >
              {linkCopied ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Link2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Product details */}
      <section className="mt-12">
        <h2 className="font-playfair text-2xl font-bold">
          {getT(locale, 'products.details')}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold">{getT(locale, 'products.materials')}</h3>
            <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
              {product.materials || '—'}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold">{getT(locale, 'products.care')}</h3>
            <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
              {product.careInstructions || '—'}
            </p>
          </div>
        </div>
      </section>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-playfair text-2xl font-bold">
              {getT(locale, 'products.relatedProducts')}
            </h2>
            <Link
              href={`/${locale}/shop`}
              className="text-sm font-medium text-primary hover:underline"
            >
              {getT(locale, 'products.shop')}
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {relatedProducts.map((rp) => {
              const rpImage = rp.images?.[0] || rp.image || '';
              return (
                <Link
                  key={rp.id}
                  href={`/${locale}/product/${rp.slug}`}
                  className="group overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-lg"
                >
                  <div className="aspect-square overflow-hidden bg-muted">
                    {rpImage ? (
                      <img
                        src={rpImage}
                        alt={rp.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                        —
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-playfair text-sm font-semibold leading-tight line-clamp-1">
                      {rp.name}
                    </h3>
                    <p className="mt-1 text-sm font-bold text-primary">
                      {formatPrice(rp.price, locale)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}