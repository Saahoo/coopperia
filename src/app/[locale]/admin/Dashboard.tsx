'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Package,
  Plus,
  RefreshCw,
  ShoppingCart,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface DashboardStats {
  todaySales: number;
  weekSales: number;
  monthSales: number;
  allTimeSales: number;
  todayOrders: number;
  weekOrders: number;
  monthOrders: number;
  totalOrders: number;
  totalRevenue: number;
  newCustomers: number;
  newSubscribers: number;
  lowStock: number;
  outOfStock: number;
  totalProducts: number;
  totalUsers: number;
  recentUsers?: { id: string; name: string | null; email: string; createdAt: string }[];
  salesTrend?: { day: string; sales: number; orders: number }[];
  statusBreakdown?: { name: string; value: number }[];
  topProducts?: { name: string; sales: number }[];
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  email: string;
  createdAt: string;
}

interface RecentProduct {
  id: string;
  name: string;
  stock: number;
}

interface TrendPoint {
  day: string;
  sales: number;
  orders: number;
}

interface StatusPoint {
  name: string;
  value: number;
}

interface TopProduct {
  name: string;
  sales: number;
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-orange-100 text-orange-800',
  ON_THE_WAY: 'bg-indigo-100 text-indigo-800',
  RETURNED: 'bg-gray-100 text-gray-800',
};

const statusLabels: Record<string, string> = {
  PENDING: 'admin.pending',
  PROCESSING: 'admin.processing',
  SHIPPED: 'admin.shipped',
  DELIVERED: 'admin.delivered',
  CANCELLED: 'admin.cancelled',
  REFUNDED: 'admin.refunded',
  ON_THE_WAY: 'admin.onTheWay',
  RETURNED: 'admin.returned',
};

const COLORS = ['#8b5e3c', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];

export function Dashboard() {
  const { locale } = useStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStock, setLowStock] = useState<RecentProduct[]>([]);
  const [salesTrend, setSalesTrend] = useState<TrendPoint[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<StatusPoint[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const t = useCallback((key: string) => getT(locale, key), [locale]);

  const fetchDashboard = useCallback(
    async (silent = false) => {
      if (!silent) setIsLoading(true);
      setIsRefreshing(silent);
      setError(null);

      try {
        const [statsRes, ordersRes, productsRes, trendRes] = await Promise.all([
          fetch('/api/admin/dashboard'),
          fetch('/api/admin/orders?limit=5'),
          fetch('/api/admin/products?lowStock=true'),
          fetch('/api/admin/reports/sales?range=7'),
        ]);

        if (!statsRes.ok) throw new Error('Dashboard request failed');

        const data: DashboardStats = await statsRes.json();
        setStats(data);
        setRecentOrders((await ordersRes.json().catch(() => ({ orders: [] }))).orders || []);
        setLowStock((await productsRes.json().catch(() => ({ products: [] }))).products || []);

        if (trendRes.ok) {
          const trend = await trendRes.json();
          setSalesTrend(trend.trend || data.salesTrend || []);
          setStatusBreakdown(trend.statusBreakdown || data.statusBreakdown || []);
          setTopProducts(trend.topProducts || data.topProducts || []);
        } else {
          setSalesTrend(data.salesTrend || []);
          setStatusBreakdown(data.statusBreakdown || []);
          setTopProducts(data.topProducts || []);
        }

        setLastUpdated(new Date());
      } catch (fetchError) {
        console.error('Dashboard fetch error:', fetchError);
        setError(t('admin.error'));
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [t],
  );

  useEffect(() => {
    // Initial data fetch; the new React lint rule flags the synchronous state
    // updates inside the async fetcher, which is the intended pattern here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, [fetchDashboard]);

  const formatCurrency = useCallback(
    (value: number, digits = 0) =>
      new Intl.NumberFormat(locale === 'tr' ? 'tr-TR' : 'en-US', {
        style: 'currency',
        currency: 'TRY',
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value || 0),
    [locale],
  );

  const formatDate = useCallback(
    (value: string) =>
      new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(value)),
    [locale],
  );

  const formattedUpdated = lastUpdated
    ? new Intl.DateTimeFormat(locale === 'tr' ? 'tr-TR' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(lastUpdated)
    : '';

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-64" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/30 bg-destructive/5">
        <CardContent className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive" />
            <div>
              <p className="font-semibold">{t('admin.error')}</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => fetchDashboard()}>
            <RefreshCw className="mr-2 h-4 w-4" />
            {t('admin.retry')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const statCards = [
    {
      label: t('admin.todaySales'),
      value: formatCurrency(stats?.todaySales || 0),
      detail: `${stats?.todayOrders || 0} ${t('admin.todayOrders').toLowerCase()}`,
      icon: DollarSign,
      accent: 'bg-primary/10 text-primary',
    },
    {
      label: t('admin.todayOrders'),
      value: String(stats?.todayOrders || 0),
      detail: `${stats?.totalOrders || 0} ${t('admin.totalOrders').toLowerCase()}`,
      icon: ShoppingCart,
      accent: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: t('admin.newCustomers'),
      value: String(stats?.newCustomers || 0),
      detail: `${stats?.newSubscribers || 0} ${t('admin.newSubscribers').toLowerCase()}`,
      icon: Users,
      accent: 'bg-violet-100 text-violet-700',
    },
    {
      label: t('admin.totalRevenue'),
      value: formatCurrency(stats?.allTimeSales || 0),
      detail: `${stats?.totalProducts || 0} ${t('admin.totalProducts').toLowerCase()}`,
      icon: Package,
      accent: 'bg-amber-100 text-amber-700',
    },
  ];

  const secondaryStats = [
    { label: t('admin.weekSales'), value: formatCurrency(stats?.weekSales || 0) },
    { label: t('admin.monthSales'), value: formatCurrency(stats?.monthSales || 0) },
    { label: t('admin.totalOrders'), value: String(stats?.totalOrders || 0) },
    {
      label: t('admin.lowStockProducts'),
      value: String(stats?.lowStock || 0),
      warn: (stats?.lowStock || 0) > 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">{t('admin.dashboard')}</p>
          <h1 className="mt-1 font-playfair text-3xl font-bold tracking-tight sm:text-4xl">
            {t('admin.overview')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('admin.dashboardSubtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {t('admin.live')}
          </span>
          {lastUpdated && (
            <span className="text-xs text-muted-foreground">
              {t('admin.lastUpdated')}: {formattedUpdated}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchDashboard(true)}
            disabled={isRefreshing}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            {t('admin.refresh')}
          </Button>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="overflow-hidden py-5 transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.label}
                </CardTitle>
                <div className={`flex h-9 w-9 items-center justify-center rounded-full ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                <div className="text-2xl font-bold tracking-tight sm:text-3xl">{card.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{card.detail}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {secondaryStats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border/70 bg-card/60 px-4 py-3"
          >
            <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
            <p className={`mt-1 text-lg font-semibold ${stat.warn ? 'text-amber-600' : 'text-foreground'}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Inventory alerts */}
      {(stats && (stats.lowStock > 0 || stats.outOfStock > 0)) && (
        <Card className="border-amber-300 bg-amber-50/70 py-4">
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-600" />
              <div className="text-sm text-amber-900">
                <span className="font-semibold">{stats.lowStock}</span>{' '}
                {t('admin.lowStockProducts').toLowerCase()}{' '}
                <span className="font-semibold">{stats.outOfStock}</span>{' '}
                {t('admin.outOfStockProducts').toLowerCase()}.
              </div>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/products?filter=lowStock">
                {t('admin.viewAll')}
                <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="py-5">
          <CardHeader className="px-5">
            <CardTitle className="text-base">{t('admin.salesTrend')}</CardTitle>
            <p className="text-xs text-muted-foreground">{t('admin.last7Days')}</p>
          </CardHeader>
          <CardContent className="px-5">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={salesTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-60" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    width={64}
                    tickFormatter={(value: number) => `₺${Math.round(value / 100)}k`}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) =>
                      name === 'sales' ? [formatCurrency(value), t('admin.revenue')] : [value, t('admin.orders')]
                    }
                  />
                  <Legend iconType="circle" iconSize={8} />
                  <Bar dataKey="sales" name={t('admin.revenue')} fill="#8b5e3c" radius={[4, 4, 0, 0]} barSize={18} />
                  <Line
                    type="monotone"
                    dataKey="orders"
                    name={t('admin.orders')}
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="py-5">
          <CardHeader className="px-5">
            <CardTitle className="text-base">{t('admin.ordersByStatus')}</CardTitle>
            <p className="text-xs text-muted-foreground">{t('admin.last7Days')}</p>
          </CardHeader>
          <CardContent className="px-5">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius="58%"
                    outerRadius="82%"
                    paddingAngle={2}
                    dataKey="value"
                    nameKey="name"
                  >
                    {statusBreakdown.map((entry, index) => (
                      <Cell key={`${entry.name}-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number, name: string) => [value, t(statusLabels[name] || name)]} />
                  <Legend iconType="circle" iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top products + recent customers */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2 py-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5">
            <div>
              <CardTitle className="text-base">{t('admin.topProducts')}</CardTitle>
              <p className="text-xs text-muted-foreground">{t('admin.last7Days')}</p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/reports">
                {t('admin.viewAll')}
                <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="px-5">
            <div className="h-72">
              {topProducts.length === 0 ? (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  {t('admin.noOrders')}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topProducts.slice(0, 5)}
                    layout="vertical"
                    margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} className="opacity-60" />
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip formatter={(value: number) => [value, t('admin.unitsSold')]} />
                    <Bar dataKey="sales" name={t('admin.unitsSold')} fill="#8b5e3c" radius={[0, 4, 4, 0]} barSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="py-5">
          <CardHeader className="px-5">
            <CardTitle className="text-base">{t('admin.recentCustomers')}</CardTitle>
            <p className="text-xs text-muted-foreground">{t('admin.last7Days')}</p>
          </CardHeader>
          <CardContent className="px-5">
            <div className="space-y-3">
              {!stats?.recentUsers || stats.recentUsers.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  {t('admin.recentCustomersEmpty')}
                </p>
              ) : (
                stats.recentUsers.slice(0, 5).map((user) => (
                  <div key={user.id} className="flex min-w-0 items-center justify-between gap-3 rounded-lg border p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{user.name || user.email}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent orders + low stock */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="py-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5">
            <div>
              <CardTitle className="text-base">{t('admin.recentOrders')}</CardTitle>
              <p className="text-xs text-muted-foreground">{t('admin.latestActivity')}</p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/orders">
                {t('admin.viewAll')}
                <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="px-5">
            <div className="space-y-3">
              {recentOrders.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">{t('admin.noOrders')}</p>
              )}
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{order.orderNumber}</p>
                    <p className="truncate text-xs text-muted-foreground">{order.email}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge className={statusColors[order.status] || ''}>
                      {t(statusLabels[order.status] || order.status)}
                    </Badge>
                    <span className="text-sm font-semibold">{formatCurrency(Number(order.total), 2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="py-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 px-5">
            <div>
              <CardTitle className="text-base">{t('admin.lowStockProducts')}</CardTitle>
              <p className="text-xs text-muted-foreground">{t('admin.needsAttention')}</p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/products?filter=lowStock">
                {t('admin.viewAll')}
                <ArrowRight className="ml-1 h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="px-5">
            <div className="space-y-3">
              {lowStock.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">{t('admin.allStocked')}</p>
              )}
              {lowStock.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">SKU: {product.id.slice(0, 8)}</p>
                  </div>
                  <Badge variant={product.stock <= 0 ? 'destructive' : 'secondary'}>
                    {product.stock} {t('admin.stockLeft').toLowerCase()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card className="py-5">
        <CardHeader className="px-5">
          <CardTitle className="text-base">{t('admin.quickActions')}</CardTitle>
        </CardHeader>
        <CardContent className="px-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Button className="justify-start" asChild>
              <Link href="/admin/products/new">
                <Plus className="mr-2 h-4 w-4" /> {t('admin.addProduct')}
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/admin/categories/new">
                <Plus className="mr-2 h-4 w-4" /> {t('admin.addCategory')}
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/admin/orders">
                <ShoppingCart className="mr-2 h-4 w-4" /> {t('admin.orders')}
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/admin/customers">
                <Users className="mr-2 h-4 w-4" /> {t('admin.customers')}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}