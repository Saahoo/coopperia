'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from '@/lib/use-locale';
import { t as getT } from '@/i18n';
import { formatPrice } from '@/lib/format';
import { OrderStatusBadge } from '../components';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Search, Download, Repeat2, ChevronLeft, ChevronRight, Package } from 'lucide-react';
import { toast } from 'sonner';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  currency: string;
  createdAt: string;
  itemCount: number;
  thumbnail: string | null;
}

const STATUSES = ['all', 'PENDING', 'PROCESSING', 'SHIPPED', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED', 'REFUNDED'];

const STATUS_KEYS: Record<string, string> = {
  PENDING: 'account.pending',
  PROCESSING: 'account.processing',
  SHIPPED: 'account.shipped',
  ON_THE_WAY: 'account.onTheWay',
  DELIVERED: 'account.delivered',
  CANCELLED: 'account.cancelled',
  REFUNDED: 'account.refunded',
};

export default function MyOrdersPage() {
  const locale = useLocale();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: '12', sort });
      if (status !== 'all') params.set('status', status);
      if (search) params.set('search', search);
      const res = await fetch(`/api/account/orders?${params.toString()}`);
      const data = await res.json();
      setOrders(data.orders || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error(getT(locale, 'account.ordersPage.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, [page, status, search, sort]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleDebounce = useCallback((v: string) => {
    setPage(1);
    setSearch(v);
  }, []);

  const rebuy = async (id: string) => {
    try {
      const res = await fetch(`/api/account/orders/${id}/rebuy`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(getT(locale, 'account.ordersPage.addedToCart'));
    } catch {
      toast.error(getT(locale, 'account.ordersPage.cartError'));
    }
  };

  const downloadInvoice = (order: Order) => {
    // Server-rendered invoice would live at /api/account/orders/[id]/invoice; for now export a summary.
    const rows = [
      [getT(locale, 'account.orderNumber'), order.orderNumber],
      [getT(locale, 'account.orderDate'), new Date(order.createdAt).toLocaleString(locale)],
      [getT(locale, 'account.orderStatus'), getT(locale, STATUS_KEYS[order.status] ?? order.status)],
      [getT(locale, 'account.orderTotal'), formatPrice(order.total, locale)],
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.orderNumber}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(getT(locale, 'account.ordersPage.invoiceExported'));
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.orders')}</h1>
        <p className="text-sm text-muted-foreground">{getT(locale, 'account.orderHistory')}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={getT(locale, 'account.ordersPage.searchPlaceholder')}
            defaultValue={search}
            onChange={(e) => {
              const v = e.target.value;
              setTimeout(() => handleDebounce(v), 350);
            }}
            className="pl-9"
          />
        </div>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
                    <SelectTrigger className="w-44"><SelectValue placeholder={getT(locale, 'account.ordersPage.status')} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{getT(locale, 'account.ordersPage.all')}</SelectItem>
                      {STATUSES.filter(s => s !== 'all').map(s => (
                        <SelectItem key={s} value={s}>{getT(locale, STATUS_KEYS[s] || s)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={sort} onValueChange={(v) => { setSort(v); setPage(1); }}>
                    <SelectTrigger className="w-40"><SelectValue placeholder={getT(locale, 'account.ordersPage.sort')} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">{getT(locale, 'account.ordersPage.newest')}</SelectItem>
                      <SelectItem value="oldest">{getT(locale, 'account.ordersPage.oldest')}</SelectItem>
                      <SelectItem value="highest">{getT(locale, 'account.ordersPage.highestTotal')}</SelectItem>
                      <SelectItem value="lowest">{getT(locale, 'account.ordersPage.lowestTotal')}</SelectItem>
                    </SelectContent>
                  </Select>
      </div>

      {/* Table */}
      <div className="rounded-md border bg-card">
        {isLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{getT(locale, 'account.ordersPage.noOrdersFound')}</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{getT(locale, 'account.ordersPage.tableOrder')}</TableHead>
                              <TableHead>{getT(locale, 'account.ordersPage.tableDate')}</TableHead>
                              <TableHead>{getT(locale, 'account.ordersPage.tableItems')}</TableHead>
                              <TableHead>{getT(locale, 'account.ordersPage.status')}</TableHead>
                              <TableHead className="text-right">{getT(locale, 'account.orderTotal')}</TableHead>
                              <TableHead className="text-right">{getT(locale, 'account.ordersPage.tableActions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-medium">
                    <Link href={`/${locale}/account/orders/${o.id}`} className="hover:underline">{o.orderNumber}</Link>
                  </TableCell>
                  <TableCell>{new Date(o.createdAt).toLocaleDateString(locale)}</TableCell>
                  <TableCell>{o.itemCount}</TableCell>
                  <TableCell><OrderStatusBadge status={o.status} locale={locale} /></TableCell>
                  <TableCell className="text-right">{formatPrice(o.total, locale)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/${locale}/account/orders/${o.id}`} title={getT(locale, 'account.ordersPage.tableOrder')}><Package className="h-4 w-4" /></Link>
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => rebuy(o.id)} title={getT(locale, 'account.orderDetailPage.buyAgain')}>
                      <Repeat2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => downloadInvoice(o)} title={getT(locale, 'account.ordersPage.exportInvoice')}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
          <span className="text-sm text-muted-foreground">
            {getT(locale, 'account.ordersPage.page')}: {page} / {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      )}
    </div>
  );
}