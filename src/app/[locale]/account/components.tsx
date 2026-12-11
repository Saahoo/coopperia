'use client';

import { Badge } from '@/components/ui/badge';
import { t as getT } from '@/i18n';

type Locale = 'en' | 'tr';

const statusMap: Record<string, { labelKey: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PENDING: { labelKey: 'account.pending', variant: 'secondary' },
  PROCESSING: { labelKey: 'account.processing', variant: 'secondary' },
  SHIPPED: { labelKey: 'account.shipped', variant: 'default' },
  ON_THE_WAY: { labelKey: 'account.onTheWay', variant: 'default' },
  DELIVERED: { labelKey: 'account.delivered', variant: 'default' },
  CANCELLED: { labelKey: 'account.cancelled', variant: 'destructive' },
  REFUNDED: { labelKey: 'account.refunded', variant: 'destructive' },
};

export function OrderStatusBadge({ status, locale = 'en' }: { status: string; locale?: Locale }) {
  const map = statusMap[status] || { labelKey: status, variant: 'outline' as const };
  return <Badge variant={map.variant}>{getT(locale, map.labelKey)}</Badge>;
}

export function PaymentStatusBadge({ status, locale = 'en' }: { status: string; locale?: Locale }) {
  const map: Record<string, { labelKey: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    PENDING: { labelKey: 'account.paymentStatus.pending', variant: 'secondary' },
    PROCESSING: { labelKey: 'account.paymentStatus.processing', variant: 'secondary' },
    SUCCEEDED: { labelKey: 'account.paymentStatus.succeeded', variant: 'default' },
    FAILED: { labelKey: 'account.paymentStatus.failed', variant: 'destructive' },
    REFUNDED: { labelKey: 'account.paymentStatus.refunded', variant: 'destructive' },
    PARTIALLY_REFUNDED: { labelKey: 'account.paymentStatus.partiallyRefunded', variant: 'destructive' },
  };
  const s = map[status] || { labelKey: status, variant: 'outline' as const };
  return <Badge variant={s.variant}>{getT(locale, s.labelKey)}</Badge>;
}

export function ReturnStatusBadge({ status, locale = 'en' }: { status: string; locale?: Locale }) {
  const map: Record<string, { labelKey: string; variant: 'secondary' | 'default' | 'destructive' }> = {
    requested: { labelKey: 'account.returnStatus.requested', variant: 'secondary' },
    approved: { labelKey: 'account.returnStatus.approved', variant: 'default' },
    received: { labelKey: 'account.returnStatus.received', variant: 'default' },
    refunded: { labelKey: 'account.returnStatus.refunded', variant: 'default' },
  };
  const s = map[status] || { labelKey: status, variant: 'secondary' as const };
  return <Badge variant={s.variant}>{getT(locale, s.labelKey)}</Badge>;
}