'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLocale } from '@/lib/use-locale';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Truck, MapPin, CheckCircle2, Copy, Link as LinkIcon, AlertTriangle, Package, ChevronLeft,
} from 'lucide-react';
import { toast } from 'sonner';

const STATUS_META: Record<string, { labelKey: string; icon: any; done: boolean }> = {
  confirmed: { labelKey: 'account.trackDetailPage.statuses.confirmed', icon: CheckCircle2, done: true },
  picked_up: { labelKey: 'account.trackDetailPage.statuses.picked_up', icon: Package, done: true },
  in_transit: { labelKey: 'account.trackDetailPage.statuses.in_transit', icon: Truck, done: false },
  out_for_delivery: { labelKey: 'account.trackDetailPage.statuses.out_for_delivery', icon: MapPin, done: false },
  delivered: { labelKey: 'account.trackDetailPage.statuses.delivered', icon: CheckCircle2, done: false },
};

export default function TrackPage() {
  const locale = useLocale();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTrack = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/account/tracking/${id}`);
      const json = await res.json();
      setData(json);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchTrack(); }, [fetchTrack]);

  const copyTracking = async () => {
    if (!data?.order?.trackingNumber) return;
    try {
      await navigator.clipboard.writeText(data.order.trackingNumber);
      toast.success(getT(locale, 'account.trackDetailPage.copied'));
    } catch {
      toast.error(getT(locale, 'account.trackDetailPage.copyError'));
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) return <div className="py-12 text-center text-muted-foreground">{getT(locale, 'account.trackDetailPage.loadError')}</div>;

  const order = data.order;
  const events = data.events || [];
  const hasTracking = data.hasTracking;
  // Determine current status from events
  const currentIdx = events.length > 0 ? events.length - 1 : 0;

  if (!hasTracking) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <Truck className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
        <h2 className="font-semibold">{getT(locale, 'account.trackDetailPage.noShipment')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{getT(locale, 'account.trackDetailPage.noShipmentDesc')}</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>{getT(locale, 'account.trackDetailPage.backToOrder')}</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="h-4 w-4" /> {getT(locale, 'account.trackDetailPage.back')}
      </button>

      <div>
        <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.trackDetailPage.title')}</h1>
        <p className="text-sm text-muted-foreground">{getT(locale, 'account.trackDetailPage.order')} {order.orderNumber}</p>
      </div>

      {/* Tracking card */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{getT(locale, 'account.trackDetailPage.carrier')}</p>
            <p className="font-medium">{order.carrier || getT(locale, 'account.trackDetailPage.defaultCarrier')}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{getT(locale, 'account.trackDetailPage.trackingNumber')}</p>
            <div className="flex items-center gap-2">
              <p className="font-mono font-medium">{order.trackingNumber || '—'}</p>
              {order.trackingNumber && (
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyTracking} aria-label={getT(locale, 'account.trackDetailPage.copy')}>
                  <Copy className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
          {order.trackingUrl && (
            <Button variant="outline" asChild>
              <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer">
                <LinkIcon className="mr-2 h-4 w-4" />{getT(locale, 'account.trackDetailPage.carrierTracking')}
              </a>
            </Button>
          )}
        </div>

        {/* Timeline */}
        <ol className="relative mt-6 space-y-0">
          {events.map((e: any, idx: number) => {
            const meta = STATUS_META[e.status] || { labelKey: e.description || e.status, icon: CheckCircle2, done: true };
            const Icon = meta.icon;
            const isCurrent = idx === currentIdx;
            return (
              <li key={e.id || idx} className="flex gap-3 pb-5 last:pb-0">
                <div className="flex flex-col items-center">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full ${isCurrent ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  {idx < events.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
                </div>
                <div className="pt-1">
                  <p className={`text-sm ${isCurrent ? 'font-semibold' : ''}`}>{getT(locale, meta.labelKey)}</p>
                  {e.location && <p className="text-xs text-muted-foreground">{e.location}</p>}
                  {e.description && <p className="text-xs text-muted-foreground">{e.description}</p>}
                  <p className="text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleString()}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Report a problem */}
      <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-4 dark:border-yellow-700 dark:bg-yellow-900/20">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-700 dark:text-yellow-300" />
          <div>
            <h3 className="font-medium text-yellow-900 dark:text-yellow-100">{getT(locale, 'account.trackDetailPage.problemTitle')}</h3>
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              {getT(locale, 'account.trackDetailPage.problemDesc')}
            </p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => router.push(`/${locale}/account/support?orderId=${id}&issue=delivery`)}>
              {getT(locale, 'account.trackDetailPage.reportProblem')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}