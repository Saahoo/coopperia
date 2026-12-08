'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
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
  const { locale } = useStore();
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
      toast.success('Tracking number copied');
    } catch {
      toast.error('Copy failed');
    }
  };

  const cancelOrder = async () => {
    if (!confirm('Cancel this order?')) return;
    try {
      const res = await fetch(`/api/account/orders/${id}/cancel`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Order cancelled');
      fetchOrder();
    } catch (e: any) {
      toast.error(e.message || 'Could not cancel');
    }
  };

  const rebuy = async () => {
    try {
      const res = await fetch(`/api/account/orders/${id}/rebuy`, { method: 'POST' });
      if (!res.ok) throw new Error();
      toast.success('Items added to cart');
      router.push('/cart');
    } catch {
      toast.error('Could not add to cart');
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

  if (!order) {
    return <div className="py-12 text-center text-muted-foreground">Order not found</div>;
  }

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
        <ChevronLeft className="h-4 w-4" /> Back to orders
      </button>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-playfair text-2xl font-bold">{order.orderNumber}</h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-sm text-muted-foreground">Placed {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {order.trackingNumber && (
            <Button variant="outline" onClick={copyTracking}><Copy className="mr-2 h-4 w-4" />Copy tracking</Button>
          )}
          {canCancel && <Button variant="outline" onClick={cancelOrder}><XCircle className="mr-2 h-4 w-4" />Cancel order</Button>}
          {canReturn && <Button variant="outline" asChild><Link href={`/account/returns?orderId=${order.id}`}><RotateCcw className="mr-2 h-4 w-4" />Request return</Link></Button>}
          <Button variant="outline" onClick={() => router.push(`/account/track/${order.id}`)}><Truck className="mr-2 h-4 w-4" />Track cargo</Button>
        </div>
      </div>

      {/* Tracking timeline */}
      <div className="rounded-xl border bg-card p-5">
        <h2 className="mb-4 font-semibold">Order progress</h2>
        <ol className="flex flex-col gap-3 sm:flex-row sm:items-start">
          {STEP_ORDER.map((step, idx) => {
            const done = STEP_ORDER.indexOf(currentStep) >= idx;
            const labels: Record<string, string> = {
              confirmed: 'Confirmed', picked_up: 'Processing', in_transit: 'Shipped',
              out_for_delivery: 'On the way', delivered: 'Delivered',
            };
            return (
              <li key={step} className="flex flex-1 items-center gap-2">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  {done ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                </span>
                <span className={`text-xs ${done ? 'font-medium' : 'text-muted-foreground'}`}>{labels[step]}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Items */}
        <div className="rounded-xl border bg-card lg:col-span-2">
          <h2 className="border-b px-4 py-3 font-semibold">Items ({order.items.length})</h2>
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
                  <p className="text-xs text-muted-foreground">Qty {it.quantity} × {it.price} {order.currency}</p>
                </div>
                <span className="text-sm font-medium">{it.total} {order.currency}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals + addresses */}
        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 font-semibold">Summary</h2>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{order.subtotal} {order.currency}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{order.discount} {order.currency}</span></div>}
              <div className="flex justify-between"><span>Shipping</span><span>{order.shippingCost} {order.currency}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{order.tax} {order.currency}</span></div>
              <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{order.total} {order.currency}</span></div>
            </div>
            <div className="mt-3"><PaymentStatusBadge status={order.paymentStatus} /></div>
          </div>

          <div className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 font-semibold">Shipping address</h2>
            <p className="text-sm text-muted-foreground whitespace-pre-line">
              {JSON.stringify(order.shippingAddress, null, 0).replace(/[{}]/g, '').replace(/"(\w+)":/g, '$1: ').replace(/,/g, '\n')}
            </p>
          </div>
        </div>
      </div>

      {/* Actions row */}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" asChild><Link href={`/account/track/${order.id}`}><Truck className="mr-2 h-4 w-4" />Track cargo</Link></Button>
        <Button variant="outline" onClick={rebuy}><ShoppingBag className="mr-2 h-4 w-4" />Buy again</Button>
        <Button variant="outline" asChild><Link href={`/account/support?orderId=${order.id}`}><Headphones className="mr-2 h-4 w-4" />Contact support</Link></Button>
        {canReturn && <Button variant="outline" asChild><Link href={`/account/returns?orderId=${order.id}`}><RotateCcw className="mr-2 h-4 w-4" />Request return</Link></Button>}
      </div>
    </div>
  );
}