'use client';

import { useStore } from '@/lib/store';
import { formatPrice } from '@/lib/format';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';

const FREE_SHIPPING_THRESHOLD = 150;

function getProductName(product: any, locale: string): string {
  if (product.nameEn && product.nameTr) {
    return product[locale === 'tr' ? 'nameTr' : 'nameEn'] || product.name;
  }
  return product.name;
}

function getProductImage(product: any): string {
  return product.image || product.images[0] || '';
}

export function CartDrawer() {
  const { locale, cart, isCartOpen, setCartOpen, setCheckoutOpen, updateQuantity, removeFromCart } =
    useStore();

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingProgress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  const freeShippingEarned = subtotal >= FREE_SHIPPING_THRESHOLD;
  const remainingForFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);

  const scrollToShop = () => {
    setCartOpen(false);
    const el = document.getElementById('shop');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            {getT(locale, 'cart.title')}
            {cart.length > 0 && (
              <span className="text-sm font-normal text-muted-foreground">
                ({cart.length})
              </span>
            )}
          </SheetTitle>
          <SheetDescription className="sr-only">
            {getT(locale, 'cart.title')}
          </SheetDescription>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4">
            <ShoppingBag className="h-16 w-16 text-muted-foreground/30" />
            <p className="font-playfair text-lg font-semibold">
              {getT(locale, 'cart.empty')}
            </p>
            <p className="text-center text-sm text-muted-foreground">
              {getT(locale, 'cart.emptyDesc')}
            </p>
            <Button
              variant="outline"
              className="mt-2 min-h-[44px]"
              onClick={scrollToShop}
            >
              {getT(locale, 'cart.continueShopping')}
            </Button>
          </div>
        ) : (
          <>
            {/* Free shipping progress */}
            <div className="px-4">
              <div className="rounded-lg bg-secondary/50 p-3">
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  {freeShippingEarned
                    ? getT(locale, 'cart.promoApplied')
                    : `${formatPrice(remainingForFreeShipping, locale)} ${
                        locale === 'tr'
                          ? 'kalıyor'
                          : 'away from free shipping'
                      }`}
                </p>
                <Progress value={shippingProgress} className="h-2" />
              </div>
            </div>

            {/* Cart items */}
            <ScrollArea className="flex-1 px-4">
              <div className="flex flex-col gap-4 py-4">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex gap-3 rounded-lg border border-border p-3"
                  >
                    <img
                      src={getProductImage(item.product)}
                      alt={getProductName(item.product, locale)}
                      className="h-20 w-20 rounded-md object-cover"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-semibold leading-tight line-clamp-2">
                          {getProductName(item.product, locale)}
                        </h4>
                        <p className="mt-0.5 text-sm font-bold text-primary">
                          {formatPrice(item.product.price, locale)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center rounded-md border border-border">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity - 1
                              )
                            }
                            className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-secondary min-w-[32px]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="flex h-8 w-8 items-center justify-center text-xs font-medium border-x border-border">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity + 1
                              )
                            }
                            className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-secondary min-w-[32px]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            removeFromCart(item.product.id);
                            toast.success(getT(locale, 'toast.removedFromCart'));
                          }}
                          className="text-muted-foreground transition-colors hover:text-destructive min-w-[44px] min-h-[44px] flex items-center justify-center"
                          aria-label={getT(locale, 'cart.removeItem')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Totals */}
            <div className="border-t border-border px-4 py-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {getT(locale, 'cart.subtotal')}
                  </span>
                  <span className="font-medium">{formatPrice(subtotal, locale)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {getT(locale, 'cart.shipping')}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {freeShippingEarned
                      ? getT(locale, 'cart.promoApplied')
                      : getT(locale, 'cart.shippingNote')}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between text-base">
                  <span className="font-semibold">{getT(locale, 'cart.total')}</span>
                  <span className="font-bold">
                    {formatPrice(subtotal, locale)}
                  </span>
                </div>
              </div>
              <Button
                className="mt-4 w-full bg-primary text-primary-foreground hover:bg-primary/90 min-h-[48px] font-semibold"
                onClick={() => {
                  setCartOpen(false);
                  setCheckoutOpen(true);
                }}
              >
                {getT(locale, 'cart.checkout')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                className="mt-2 w-full min-h-[44px]"
                onClick={scrollToShop}
              >
                {getT(locale, 'cart.continueShopping')}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}