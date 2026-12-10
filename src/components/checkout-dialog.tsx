'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSupabaseAuth } from '@/lib/supabase/provider';
import { useStore } from '@/lib/store';
import { formatPrice } from '@/lib/format';
import { t as getT } from '@/i18n';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { LogIn, UserPlus } from 'lucide-react';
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
  SheetDescription,
} from '@/components/ui/sheet';
import {
  CheckCircle2,
  ShoppingBag,
  Tag,
  Loader2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DISCOUNT_THRESHOLD = 250;
const DISCOUNT_RATE = 0.1;
const SHIPPING_COST = 0;

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

const initialFormData: FormData = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
};

function getProductName(product: any, locale: string): string {
  if (product.nameEn && product.nameTr) {
    return product[locale === 'tr' ? 'nameTr' : 'nameEn'] || product.name;
  }
  return product.name;
}

function getProductImage(product: any): string {
  return product.image || product.images[0] || '';
}

export function CheckoutDialog() {
  const { user } = useSupabaseAuth();
  const { locale, cart, isCheckoutOpen, setCheckoutOpen, clearCart } = useStore();
  const isMobile = useIsMobile();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const hasDiscount = subtotal > DISCOUNT_THRESHOLD;
  const discountAmount = hasDiscount ? subtotal * DISCOUNT_RATE : 0;
  const total = subtotal - discountAmount + SHIPPING_COST;

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isFormValid =
    formData.fullName.trim() !== '' &&
    formData.email.trim() !== '' &&
    formData.phone.trim() !== '' &&
    formData.address.trim() !== '' &&
    formData.city.trim() !== '' &&
    formData.postalCode.trim() !== '';

  const handleSubmit = async () => {
    if (!isFormValid) return;
    setIsSubmitting(true);
    // Simulate order processing
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setIsSuccess(true);
    clearCart();
  };

  const handleClose = () => {
    setCheckoutOpen(false);
    // Reset after animation completes
    setTimeout(() => {
      setFormData(initialFormData);
      setIsSuccess(false);
    }, 300);
  };

  const handleContinueShopping = () => {
    setCheckoutOpen(false);
    setTimeout(() => {
      setFormData(initialFormData);
      setIsSuccess(false);
      const el = document.getElementById('shop');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  };

  const formFields: { key: keyof FormData; type?: string }[] = [
    { key: 'fullName' },
    { key: 'email', type: 'email' },
    { key: 'phone', type: 'tel' },
    { key: 'address' },
    { key: 'city' },
    { key: 'postalCode' },
  ];

  const orderSummaryContent = (
    <div className="space-y-3">
      <h3 className="font-playfair text-base font-semibold">
        {getT(locale, 'checkout.orderSummary')}
      </h3>
      <ScrollArea className="max-h-48">
        <div className="space-y-3">
          {cart.map((item) => (
            <div key={item.product.id} className="flex items-center gap-3">
              <img
                src={getProductImage(item.product)}
                alt={getProductName(item.product, locale)}
                className="h-12 w-12 rounded-md object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {getProductName(item.product, locale)}
                </p>
                <p className="text-xs text-muted-foreground">
                  x{item.quantity}
                </p>
              </div>
              <span className="text-sm font-semibold flex-shrink-0">
                {formatPrice(item.product.price * item.quantity, locale)}
              </span>
            </div>
          ))}
        </div>
      </ScrollArea>
      <Separator />
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">
            {getT(locale, 'cart.subtotal')}
          </span>
          <span className="font-medium">{formatPrice(subtotal, locale)}</span>
        </div>
        {hasDiscount && (
          <div className="flex justify-between text-green-600">
            <span className="flex items-center gap-1">
              <Tag className="h-3 w-3" />
              {getT(locale, 'checkout.discountLabel')}
            </span>
            <span>-{formatPrice(discountAmount, locale)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-muted-foreground">
            {getT(locale, 'cart.shipping')}
          </span>
          <span className="text-sm font-medium">
            {SHIPPING_COST === 0
              ? locale === 'tr'
                ? 'Ücretsiz'
                : 'Free'
              : formatPrice(SHIPPING_COST, locale)}
          </span>
        </div>
        <Separator />
        <div className="flex justify-between text-base">
          <span className="font-semibold">{getT(locale, 'cart.total')}</span>
          <span className="font-bold">{formatPrice(total, locale)}</span>
        </div>
      </div>
      {hasDiscount && (
        <div className="flex items-center gap-2 rounded-md bg-green-50 border border-green-200 p-2.5">
          <Tag className="h-4 w-4 text-green-600 flex-shrink-0" />
          <p className="text-xs font-medium text-green-700">
            {getT(locale, 'checkout.discountApplied')}
          </p>
        </div>
      )}
    </div>
  );

  const checkoutForm = (
    <AnimatePresence mode="wait">
      {!isSuccess ? (
        <motion.div
          key="form"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {formFields.map((field) => (
              <div
                key={field.key}
                className={field.key === 'address' ? 'sm:col-span-2' : ''}
              >
                <Label htmlFor={`checkout-${field.key}`} className="mb-1.5">
                  {getT(locale, `checkout.${field.key}`)}
                </Label>
                <Input
                  id={`checkout-${field.key}`}
                  type={field.type ?? 'text'}
                  value={formData[field.key]}
                  onChange={(e) => updateField(field.key, e.target.value)}
                  className="min-h-[44px]"
                  placeholder={getT(locale, `checkout.${field.key}`)}
                />
              </div>
            ))}
          </div>
          {/* Account prompt: login / create account, guest checkout always allowed */}
          <div className="mt-4 rounded-lg border border-border bg-muted/40 p-3">
            {user ? (
              <p className="text-xs text-muted-foreground">
                {getT(locale, 'checkout.orderedAs')}: <span className="font-medium text-foreground">{user?.email}</span>
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">{getT(locale, 'checkout.guestNote')}</p>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/${locale}/account/login?callbackUrl=${encodeURIComponent(typeof window !== 'undefined' ? window.location.pathname : '/')}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    {getT(locale, 'checkout.loginHere')}
                  </Link>
                  <Link
                    href={`/${locale}/account/register?callbackUrl=${encodeURIComponent(typeof window !== 'undefined' ? window.location.pathname : '/')}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {getT(locale, 'checkout.createOne')}
                  </Link>
                </div>
              </div>
            )}
          </div>
          <div className="mt-6">{orderSummaryContent}</div>
          <Button
            className="mt-4 w-full min-h-[48px] bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
            disabled={!isFormValid || isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {getT(locale, 'checkout.placeOrder')}
          </Button>
        </motion.div>
      ) : (
        <motion.div
          key="success"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center justify-center py-8 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
          >
            <CheckCircle2 className="h-16 w-16 text-green-500" />
          </motion.div>
          <h3 className="mt-4 font-playfair text-xl font-bold">
            {getT(locale, 'checkout.orderSuccess')}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-xs">
            {getT(locale, 'checkout.orderSuccessDesc')}
          </p>
          <Button
            className="mt-6 min-h-[48px] bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
            onClick={handleContinueShopping}
          >
            {getT(locale, 'checkout.continueShopping')}
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (isMobile) {
    return (
      <Sheet open={isCheckoutOpen} onOpenChange={(v) => !v && handleClose()}>
        <SheetContent side="bottom" className="h-[92vh] rounded-t-xl">
          <SheetHeader>
            <SheetTitle className="font-playfair text-xl">
              {getT(locale, 'checkout.title')}
            </SheetTitle>
            <SheetDescription>
              {getT(locale, 'checkout.subtitle')}
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="flex-1 -mx-6 px-6">
            <div className="py-4">
              {checkoutForm}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={isCheckoutOpen} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="font-playfair text-xl">
            {getT(locale, 'checkout.title')}
          </DialogTitle>
          <DialogDescription>
            {getT(locale, 'checkout.subtitle')}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(90vh-6rem)] px-6">
          <div className="py-4">
            {checkoutForm}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}