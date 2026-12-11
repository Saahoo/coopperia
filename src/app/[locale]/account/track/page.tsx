'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '@/lib/use-locale';
import { t as getT } from '@/i18n';
import { formatPrice } from '@/lib/format';
import { Package, Truck, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface OrderRow {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  currency: string;
  createdAt: string;
  itemCount: number;
  thumbnail: string | null;
}

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'account.pending',
  PROCESSING: 'account.processing',
  SHIPPED: 'account.shipped',
  ON_THE_WAY: 'account.onTheWay',
  DELIVERED: 'account.delivered',
  CANCELLED: 'account.cancelled',
  REFUNDED: 'account.refunded',
};

export default function TrackIndexPage() {
  const locale = useLocale();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/account/orders?limit=50');
        const json = await res.json();
        if (!cancelled) setOrders(json.orders ?? []);
      } catch {
        // leave empty
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.track')}</h1>
        <p className="text-sm text-muted-foreground">
          {getT(locale, 'account.orderHistory')}
        </p>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> {getT(locale, 'common.loading')}
        </div>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{getT(locale, 'account.noOrders')}</p>
            <Button asChild className="mt-4">
              <Link href={`/${locale}/shop`}>{getT(locale, 'account.startShopping')}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="flex flex-wrap items-center gap-4 py-4">
                {order.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={order.thumbnail}
                    alt=""
                    className="h-14 w-14 rounded-md object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                    <Package className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-[180px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{order.orderNumber}</p>
                    <Badge variant="secondary">{getT(locale, STATUS_LABEL[order.status] ?? order.status)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString(locale)} · {order.itemCount} {getT(locale, 'account.trackPage.items')} ·{' '}
                    {formatPrice(order.total, locale)}
                  </p>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/${locale}/account/track/${order.id}`}>
                    <Truck className="mr-2 h-4 w-4" />
                    {getT(locale, 'account.track')}
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}