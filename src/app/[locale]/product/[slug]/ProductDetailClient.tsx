'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import type { Product } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  ShoppingCart,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  X,
  Share2,
  Link2,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import { useIsMobile } from '@/hooks/use-mobile';
import { motion } from 'framer-motion';

interface ProductDetailClientProps {
  product: Product & {
    category: { name: string; slug: string };
  };
  relatedProducts: Array<Product & { category: { name: string; slug: string } }>;
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const { locale, selectedProduct, setSelectedProduct, addToCart } = useStore();
  const isDesktop = !useIsMobile();
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [linkCopied, setLinkCopied] = useState(false);

  const hasDiscount = product.originalPrice && product.originalPrice > product.price;

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % product.images.length);
  };
  const prevImage = () => {
    setCurrentImage(
      (prev) => (prev - 1 + product.images.length) % product.images.length
    );
  };

  const handleAddToCart = () => {
    addToCart(product as any, quantity);
    toast.success(getT(locale, 'toast.addedToCart'));
    setSelectedProduct(null);
  };

  const handleShare = async () => {
    const shareData = {
      title: product.name,
      text: product.shortDesc || '',
      url: `https://coopperia.art/${locale}/product/${product.slug}`,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled or error
      }
    } else {
      await copyLink();
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `https://coopperia.art/${locale}/product/${product.slug}`
      );
      setLinkCopied(true);
      toast.success(getT(locale, 'share.linkCopied'));
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const close = () => {
    setSelectedProduct(null);
    setCurrentImage(0);
    setQuantity(1);
  };

  const imageGallery = (
    <>
      <div className="relative aspect-square w-full overflow-hidden bg-muted rounded-t-lg md:rounded-l-lg md:rounded-tr-none">
        <img
          src={product.images[currentImage]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300"
        />
        {product.images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 transition-colors hover:bg-background min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 transition-colors hover:bg-background min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
        {product.images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {product.images.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentImage(i)}
                className={`h-2 rounded-full transition-all min-w-[16px] ${i === currentImage ? 'w-6 bg-primary' : 'w-2 bg-white/60'}`}
                aria-label={`Image ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
      {/* Thumbnails */}
      <div className="flex gap-2 p-2">
        {product.images.map((img, i) => (
          <button
            key={i}
            onClick={() => setCurrentImage(i)}
            className={`h-16 w-16 overflow-hidden rounded border-2 transition-all ${i === currentImage ? 'border-primary' : 'border-transparent hover:border-border'}`}
          >
            <img src={img} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </>
  );

  const productInfo = (
    <div className="overflow-y-auto p-6">
      <h2 className="font-playfair text-2xl font-bold">{product.name}</h2>
      <div className="mt-2 flex items-baseline gap-3">
        <span className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</span>
        {hasDiscount && (
          <>
            <span className="text-lg text-muted-foreground line-through">
              ${product.originalPrice!.toFixed(2)}
            </span>
            <Badge variant="destructive">
              -{Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)}%
            </Badge>
          </>
        )}
      </div>
      <Separator className="my-4" />
      <p className="text-sm leading-relaxed text-muted-foreground">
        {product.description}
      </p>
      <Separator className="my-4" />
      <div className="space-y-3 text-sm">
        <div>
          <h4 className="font-semibold">{getT(locale, 'products.materials')}</h4>
          <p className="mt-0.5 text-muted-foreground">{product.materials || 'N/A'}</p>
        </div>
        <div>
          <h4 className="font-semibold">{getT(locale, 'products.care')}</h4>
          <p className="mt-0.5 text-muted-foreground">{product.careInstructions || 'N/A'}</p>
        </div>
      </div>
      <Separator className="my-4" />

      {/* Social Sharing */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {getT(locale, 'products.shareProduct')}
        </span>
        <div className="flex gap-1.5">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 min-w-[32px] min-h-[32px]"
            onClick={handleShare}
            aria-label="Share"
          >
            <Share2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 min-w-[32px] min-h-[32px]"
            onClick={copyLink}
            aria-label="Copy link"
          >
            {linkCopied ? (
              <Check className="h-3.5 w-3.5 text-green-600" />
            ) : (
              <Link2 className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Add to cart / Out of stock */}
      {product.stock > 0 ? (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-0 rounded-lg border border-border">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-r-none min-w-[44px] min-h-[44px]"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="flex h-11 w-12 items-center justify-center border-x border-border text-sm font-medium">
              {quantity}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-l-none min-w-[44px] min-h-[44px]"
              onClick={() => setQuantity(Math.min(quantity + 1, product.stock))}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <Button
            size="lg"
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 min-h-[48px]"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            {getT(locale, 'products.addToCart')}
          </Button>
        </div>
      ) : (
        <Button size="lg" className="w-full" disabled>
          {getT(locale, 'products.outOfStock')}
        </Button>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <>
          <Separator className="my-6" />
          <h3 className="font-playfair text-lg font-bold">
            {getT(locale, 'products.relatedProducts')}
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {relatedProducts.map((rp, i) => (
              <motion.div
                key={rp.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.1 }}
                className="cursor-pointer"
                onClick={() => {
                  setSelectedProduct(rp as any);
                  setCurrentImage(0);
                  setQuantity(1);
                }}
              >
                <div className="overflow-hidden rounded-md border border-border bg-card transition-all duration-300 hover:shadow-md">
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={rp.images[0]}
                      alt={rp.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-2.5">
                    <h4 className="text-xs font-playfair font-semibold leading-tight line-clamp-1">
                      {rp.name}
                    </h4>
                    <p className="mt-1 text-sm font-bold text-primary">${rp.price.toFixed(2)}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );

  return isDesktop ? (
    <Dialog open={true} onOpenChange={close}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>{product.description}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 max-h-[90vh]">
          <div className="relative">{imageGallery}</div>
          {productInfo}
        </div>
      </DialogContent>
    </Dialog>
  ) : (
    <Sheet open={true} onOpenChange={close}>
      <SheetContent side="bottom" className="h-[92vh] rounded-t-xl p-0">
        <SheetHeader className="sr-only">
          <SheetTitle>{product.name}</SheetTitle>
        </SheetHeader>
        <div className="flex h-full flex-col overflow-hidden">
          <div className="relative aspect-[4/3] w-full flex-shrink-0 overflow-hidden bg-muted">
            <img
              src={product.images[currentImage]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            <button
              onClick={close}
              className="absolute right-3 top-3 z-10 rounded-full bg-background/80 p-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
            {product.images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
            {product.images.length > 1 && (
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                {product.images.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`h-2 rounded-full transition-all min-w-[16px] ${i === currentImage ? 'w-6 bg-primary' : 'w-2 bg-white/60'}`}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            <h2 className="font-playfair text-2xl font-bold">{product.name}</h2>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</span>
              {hasDiscount && (
                <span className="text-lg text-muted-foreground line-through">
                  ${product.originalPrice!.toFixed(2)}
                </span>
              )}
            </div>
            <Separator className="my-4" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
            <Separator className="my-4" />
            <div className="space-y-3 text-sm">
              <div>
                <h4 className="font-semibold">{getT(locale, 'products.materials')}</h4>
                <p className="mt-0.5 text-muted-foreground">{product.materials || 'N/A'}</p>
              </div>
              <div>
                <h4 className="font-semibold">{getT(locale, 'products.care')}</h4>
                <p className="mt-0.5 text-muted-foreground">{product.careInstructions || 'N/A'}</p>
              </div>
            </div>

            {/* Social Sharing */}
            <div className="mt-4 flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {getT(locale, 'products.shareProduct')}
              </span>
              <div className="flex gap-1.5">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 min-w-[32px] min-h-[32px]"
                  onClick={handleShare}
                >
                  <Share2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 min-w-[32px] min-h-[32px]"
                  onClick={copyLink}
                >
                  {linkCopied ? (
                    <Check className="h-3.5 w-3.5 text-green-600" />
                  ) : (
                    <Link2 className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            </div>

            <Separator className="my-4" />
            {product.stock > 0 ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-lg border border-border">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-r-none min-w-[44px] min-h-[44px]"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="flex h-11 w-12 items-center justify-center border-x border-border text-sm font-medium">
                    {quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-l-none min-w-[44px] min-h-[44px]"
                    onClick={() => setQuantity(Math.min(quantity + 1, product.stock))}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  size="lg"
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 min-h-[48px]"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  {getT(locale, 'products.addToCart')}
                </Button>
              </div>
            ) : (
              <Button size="lg" className="w-full" disabled>
                {getT(locale, 'products.outOfStock')}
              </Button>
            )}

            {/* Related Products (mobile) */}
            {relatedProducts.length > 0 && (
              <>
                <Separator className="my-5" />
                <h3 className="font-playfair text-base font-bold">
                  {getT(locale, 'products.relatedProducts')}
                </h3>
                <div className="mt-3 flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
                  {relatedProducts.map((rp) => (
                    <div
                      key={rp.id}
                      className="flex-shrink-0 w-32 cursor-pointer"
                      onClick={() => {
                        setSelectedProduct(rp as any);
                        setCurrentImage(0);
                        setQuantity(1);
                      }}
                    >
                      <div className="overflow-hidden rounded-md border border-border bg-card transition-shadow hover:shadow-md">
                        <div className="relative aspect-square overflow-hidden">
                          <img
                            src={rp.images[0]}
                            alt={rp.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-2">
                          <h4 className="text-[11px] font-playfair font-semibold leading-tight line-clamp-1">
                            {rp.name}
                          </h4>
                          <p className="mt-0.5 text-xs font-bold text-primary">${rp.price.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}