'use client';

import { Badge } from '@/components/ui/badge';

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  PENDING: { label: 'Pending', variant: 'secondary' },
  PROCESSING: { label: 'Processing', variant: 'secondary' },
  SHIPPED: { label: 'Shipped', variant: 'default' },
  ON_THE_WAY: { label: 'On the way', variant: 'default' },
  DELIVERED: { label: 'Delivered', variant: 'default' },
  CANCELLED: { label: 'Cancelled', variant: 'destructive' },
  REFUNDED: { label: 'Refunded', variant: 'destructive' },
};

export function OrderStatusBadge({ status }: { status: string }) {
  const map = statusMap[status] || { label: status, variant: 'outline' as const };
  return <Badge variant={map.variant}>{map.label}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    PENDING: { label: 'Pending', variant: 'secondary' },
    PROCESSING: { label: 'Processing', variant: 'secondary' },
    SUCCEEDED: { label: 'Paid', variant: 'default' },
    FAILED: { label: 'Failed', variant: 'destructive' },
    REFUNDED: { label: 'Refunded', variant: 'destructive' },
    PARTIALLY_REFUNDED: { label: 'Partially refunded', variant: 'destructive' },
  };
  const s = map[status] || { label: status, variant: 'outline' as const };
  return <Badge variant={s.variant}>{s.label}</Badge>;
}

export function ReturnStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: 'secondary' | 'default' | 'destructive' }> = {
    requested: { label: 'Requested', variant: 'secondary' },
    approved: { label: 'Approved', variant: 'default' },
    received: { label: 'Received', variant: 'default' },
    refunded: { label: 'Refunded', variant: 'default' },
  };
  const s = map[status] || { label: status, variant: 'secondary' as const };
  return <Badge variant={s.variant}>{s.label}</Badge>;
}