'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useLocale } from '@/lib/use-locale';
import { t as getT } from '@/i18n';
import { formatPrice } from '@/lib/format';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CheckCircle2, Truck, MapPin, Package, Copy, Link as LinkIcon, RotateCcw, XCircle, Headphones,
  ShoppingBag, Download, ChevronLeft,
} from 'lucide-react';
import { toast } from 'sonner';

const STEP_ORDER = ['confirmed', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'];

export default function OrderDetailsPage() {
  const locale = useLocale();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrder = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/account/orders/${id}`);
      const data = await res.json();
      setOrder(data.order);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchOrder(); }, [fetchOrder]);

  const copyTracking = async () => {
    if (!order?.trackingNumber) return;
    try {
      await navigator.clipboard.writeText(order.trackingNumber);
      toast.success(getT(locale, 'account.orderDetailPage.copied'));
    } catch {
      toast.error(getT(locale, 'account.orderDetailPage.copyError'));
    }
  };

  const cancelOrder = async () => {
    if (!confirm(getT(locale, 'account.orderDetailPage.cancelConfirm'))) return;
    try {
      const res = await fetch(`/api/account/orders/${id}/cancel`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(getT(locale, 'account.orderDetailPage.cancelled'));
      fetchOrder();
    } catch (e: any) {
      toast.error(e.message || getT(locale, 'account.orderDetailPage.cancelError'));
    }
  };

  const rebuy = async () => {
    try {
      const res = await fetch(`/api/account/orders/${id}/rebuy`, { method: 'POST' });
      if (!res.ok) throw new Error();
      toast.success(getT(locale, 'account.orderDetailPage.rebuySuccess'));
      router.push(`/${locale}/cart`);
    } catch {
      toast.error(getT(locale, 'account.orderDetailPage.rebuyError'));
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!order) return <div className="py-12 text-center text-muted-foreground">{getT(locale, 'account.orderDetailPage.notFound')}</div>;

  const canCancel = ['PENDING', 'PROCESSING'].includes(order.status);
  const canReturn = order.status === 'DELIVERED';
  const currentStep = order.status === 'DELIVERED' ? 'delivered'
    : order.status === 'ON_THE_WAY' ? 'out_for_delivery'
    : order.status === 'SHIPPED' ? 'in_transit'
    : order.status === 'PROCESSING' ? 'picked_up'
    : 'confirmed';

  return (
    <div className="space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="h-4 w-4" /> {getT(locale, 'account.orderDetailPage.backToOrders')}
      </button>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-playfair text-2xl font-bold">{order.orderNumber}</h1>
            <OrderStatusBadge status={order.status} locale={locale} />
          </div>
          <p className="text-sm text-muted-foreground">{getT(locale, 'account.orderDetailPage.placed')} {new Date(order.createdAt).toLocaleString(locale)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {order.trackingNumber && (
            <Button variant="outline" onClick={copyTracking}><Copy className="mr-2 h-4 w-4" />{getT(locale, 'account.orderDetailPage.copyTracking')}</Button>
          )}
          {canCancel && <Button variant="outline" onClick={cancelOrder}><XCircle className="mr-2 h-4 w-4" />{getT(locale, 'account.orderDetailPage.cancelOrder')}</Button>}
          {canReturn && <Button variant="outline" asChild><Link href={`/${locale}/account/returns?orderId=${order.id}`}><RotateCcw className="mr-2 h-4 w-4" />{getT(locale, 'account.orderDetailPage.requestReturn')}</Link></Button>}
          <Button variant="outline" onClick={() => router.push(`/${locale}/account/track/${order.id}`)}><Truck className="mr-2 h-4 w-4" />{getT(locale, 'account.orderDetailPage.trackCargo')}</Button>
        </div>
      </div>

      {/* Tracking timeline */}
      <div className="rounded-xl border bg-card p-5">
        <h2 className="mb-4 font-semibold">{getT(locale, 'account.orderDetailPage.orderProgress')}</h2>
        <ol className="flex flex-col gap-3 sm:flex-row sm:items-start">
          {STEP_ORDER.map((step, idx) => {
            const done = STEP_ORDER.indexOf(currentStep) >= idx;
            const labels: Record<string, string> = {
              confirmed: 'account.orderDetailPage.confirmed',
              picked_up: 'account.orderDetailPage.pickedUp',
              in_transit: 'account.orderDetailPage.shipped',
              out_for_delivery: 'account.orderDetailPage.onTheWay',
              delivered: 'account.orderDetailPage.delivered',
            };
            return (
              <li key={step} className="flex flex-1 items-center gap-2">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  {done ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                </span>
                <span className={`text-xs ${done ? 'font-medium' : 'text-muted-foreground'}`}>{getT(locale, labels[step])}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Items */}
        <div className="rounded-xl border bg-card lg:col-span-2">
          <h2 className="border-b px-4 py-3 font-semibold">{getT(locale, 'account.orderDetailPage.items')} ({order.items.length})</h2>
          <ul className="divide-y divide-border">
            {order.items.map((it: any) => (
              <li key={it.id} className="flex gap-3 p-4">
                {it.image ? (
                  <Image src={it.image} alt={it.name} width={64} height={64} className="h-16 w-16 rounded-md object-cover" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-md bg-muted"><Package className="h-6 w-6 text-muted-foreground" /></div>
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">{it.name}</p>
                  <p className="text-xs text-muted-foreground">{getT(locale, 'account.orderDetailPage.qty')} {it.quantity} × {formatPrice(it.price, locale)}</p>
                </div>
                <span className="text-sm font-medium">{formatPrice(it.total, locale)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals + addresses */}
        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 font-semibold">{getT(locale, 'account.orderDetailPage.summary')}</h2>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span>{getT(locale, 'account.orderDetailPage.subtotal')}</span><span>{formatPrice(order.subtotal, locale)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-green-600"><span>{getT(locale, 'account.orderDetailPage.discount')}</span><span>-{formatPrice(order.discount, locale)}</span></div>}
              <div className="flex justify-between"><span>{getT(locale, 'account.orderDetailPage.shipping')}</span><span>{formatPrice(order.shippingCost, locale)}</span></div>
              <div className="flex justify-between"><span>{getT(locale, 'account.orderDetailPage.tax')}</span><span>{formatPrice(order.tax, locale)}</span></div>
              <div className="flex justify-between border-t pt-2 font-semibold"><span>{getT(locale, 'account.orderDetailPage.total')}</span><span>{formatPrice(order.total, locale)}</span></div>
            </div>
            <div className="mt-3"><PaymentStatusBadge status={order.paymentStatus} locale={locale} /></div>
          </div>

          <div className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 font-semibold">{getT(locale, 'account.orderDetailPage.shippingAddress')}</h2>
            <div className="grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
              {Object.entries(order.shippingAddress || {}).map(([key, value]) => {
                const labels: Record<string, string> = {
                  name: getT(locale, 'account.orderDetailPage.addressName'),
                  phone: getT(locale, 'account.orderDetailPage.addressPhone'),
                  street: getT(locale, 'account.orderDetailPage.addressStreet'),
                  city: getT(locale, 'account.orderDetailPage.addressCity'),
                  state: getT(locale, 'account.orderDetailPage.addressState'),
                  postalCode: getT(locale, 'account.orderDetailPage.addressPostalCode'),
                  country: getT(locale, 'account.orderDetailPage.addressCountry'),
                  email: getT(locale, 'account.orderDetailPage.addressEmail'),
                };
                const label = labels[key] || key;
                return value ? <div key={key} className="text-muted-foreground"><span className="text-foreground">{label}: </span>{String(value)}</div> : null;
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Actions row */}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" asChild><Link href={`/${locale}/account/track/${order.id}`}><Truck className="mr-2 h-4 w-4" />{getT(locale, 'account.orderDetailPage.trackCargo')}</Link></Button>
        <Button variant="outline" onClick={rebuy}><ShoppingBag className="mr-2 h-4 w-4" />{getT(locale, 'account.orderDetailPage.buyAgain')}</Button>
        <Button variant="outline" asChild><Link href={`/${locale}/account/support?orderId=${order.id}`}><Headphones className="mr-2 h-4 w-4" />{getT(locale, 'account.orderDetailPage.contactSupport')}</Link></Button>
        {canReturn && <Button variant="outline" asChild><Link href={`/${locale}/account/returns?orderId=${order.id}`}><RotateCcw className="mr-2 h-4 w-4" />{getT(locale, 'account.orderDetailPage.requestReturn')}</Link></Button>}
      </div>
    </div>
  );
}