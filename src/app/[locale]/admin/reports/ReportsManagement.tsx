'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Download, RefreshCw, BarChart3, Users, Package, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

type ReportType = 'sales' | 'customers' | 'inventory';

export function ReportsManagement() {
  const { locale } = useStore();
  const [reportType, setReportType] = useState<ReportType>('sales');
  const [days, setDays] = useState(30);
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReport = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/admin/reports?type=${reportType}&days=${days}`);
      const json = await res.json();
      if (json.error) { toast.error(json.error); setData(null); }
      else setData(json);
    } catch {
      toast.error('Failed to load report');
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [reportType, days]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  const exportCSV = () => {
    if (!data) return;
    let csv = '';
    if (reportType === 'sales') {
      csv = 'Metric,Value\nTotal Revenue,' + data.totalRevenue + '\nOrders,' + data.orders + '\nAverage Order,' + data.averageOrder;
      if (data.dailyRevenue?.length) {
        csv += '\n\nDate,Revenue\n' + data.dailyRevenue.map((d: any) => `${d.date},${d.value}`).join('\n');
      }
    } else if (reportType === 'customers') {
      csv = 'Metric,Value\nTotal Customers,' + data.totalCustomers + '\nNew Customers,' + data.newCustomers + '\nFirst-Time Buyers,' + data.firstTimeBuyers;
      if (data.topCustomers?.length) {
        csv += '\n\nCustomer,Orders,Total\n' + data.topCustomers.map((c: any) => `${c.user?.name || c.user?.email},${c.orders},${c.total}`).join('\n');
      }
    } else if (reportType === 'inventory') {
      csv = 'Metric,Value\nTotal Products,' + data.totalProducts + '\nLow Stock,' + data.lowStock + '\nOut of Stock,' + data.outOfStock;
      if (data.lowStockItems?.length) {
        csv += '\n\nSKU,Product,Stock,Price,Status\n' + data.lowStockItems.map((p: any) => `${p.sku},${p.name},${p.stock},${p.price},${p.status}`).join('\n');
      }
    }
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType}-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported');
  };

  const metrics = () => {
    if (!data) return [];
    if (reportType === 'sales') return [
      { label: 'Total Revenue', value: `$${data.totalRevenue}`, icon: DollarSign },
      { label: 'Orders', value: data.orders, icon: BarChart3 },
      { label: 'Avg. Order', value: `$${data.averageOrder?.toFixed(2)}`, icon: DollarSign },
    ];
    if (reportType === 'customers') return [
      { label: 'Total Customers', value: data.totalCustomers, icon: Users },
      { label: 'New Customers', value: data.newCustomers, icon: Users },
      { label: 'First-Time Buyers', value: data.firstTimeBuyers, icon: Users },
    ];
    return [
      { label: 'Total Products', value: data.totalProducts, icon: Package },
      { label: 'Low Stock', value: data.lowStock, icon: Package },
      { label: 'Out of Stock', value: data.outOfStock, icon: Package },
    ];
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{getT(locale, 'admin.reports')}</h2>
          <p className="text-sm text-muted-foreground">Reports & analytics</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Report" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="sales">Sales</SelectItem>
              <SelectItem value="customers">Customers</SelectItem>
              <SelectItem value="inventory">Inventory</SelectItem>
            </SelectContent>
          </Select>
          <Input type="number" min="1" max="365" value={days} onChange={(e) => setDays(parseInt(e.target.value) || 30)} className="w-24" />
          <Button variant="outline" onClick={fetchReport} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <Button onClick={exportCSV} disabled={!data}>
            <Download className="mr-2 h-4 w-4" />Export
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {metrics().map((m) => (
          <div key={m.label} className="rounded-lg border bg-card p-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <m.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{m.label}</p>
              <p className="text-xl font-semibold">{m.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-md border bg-card">
        {isLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          <>
            {reportType === 'sales' && data?.ordersByStatus && (
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Status</TableHead><TableHead>Orders</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(data.ordersByStatus).map(([status, count]) => (
                    <TableRow key={status}>
                      <TableCell className="font-medium">{status}</TableCell>
                      <TableCell>{count as number}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {reportType === 'sales' && data?.dailyRevenue?.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Date</TableHead><TableHead>Revenue</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {data.dailyRevenue.slice(-30).map((d: any) => (
                    <TableRow key={d.date}>
                      <TableCell>{d.date}</TableCell>
                      <TableCell>${d.value}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {reportType === 'customers' && data?.topCustomers && data.topCustomers.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Customer</TableHead><TableHead>Orders</TableHead><TableHead>Total</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {data.topCustomers.map((c: any) => (
                    <TableRow key={c.userId || c.user?.email}>
                      <TableCell>{c.user?.name || c.user?.email || '—'}</TableCell>
                      <TableCell>{c.orders}</TableCell>
                      <TableCell>${c.total}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {reportType === 'inventory' && data?.lowStockItems && data.lowStockItems.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow><TableHead>SKU</TableHead><TableHead>Product</TableHead><TableHead>Stock</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {data.lowStockItems.slice(0, 50).map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono">{p.sku}</TableCell>
                      <TableCell>{p.name}</TableCell>
                      <TableCell><Badge variant={p.stock === 0 ? 'destructive' : 'secondary'}>{p.stock}</Badge></TableCell>
                      <TableCell>${p.price}</TableCell>
                      <TableCell>{p.status}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            {!data || (reportType === 'sales' && !data.ordersByStatus && !data.dailyRevenue?.length) || (reportType === 'customers' && !data.topCustomers?.length) || (reportType === 'inventory' && !data.lowStockItems?.length) ? (
              <div className="text-center py-12 text-muted-foreground">No data for this report</div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}