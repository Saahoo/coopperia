'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Users,
  Package,
  DollarSign,
  AlertTriangle,
  Plus,
  ArrowRight,
  Truck,
  RotateCcw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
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
  price: number;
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

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function Dashboard() {
  const { locale } = useStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStock, setLowStock] = useState<RecentProduct[]>([]);
  const [salesTrend, setSalesTrend] = useState<{ day: string; sales: number; orders: number }[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<{ name: string; value: number }[]>([]);
  const [topProducts, setTopProducts] = useState<{ name: string; sales: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const t = useCallback((key: string) => {
    // Use the i18n t function via dynamic import is not available in client;
    // we rely on the global from the layout instead. Fallback to key.
    return key;
  }, [locale]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, ordersRes, productsRes, trendRes] = await Promise.all([
          fetch('/api/admin/dashboard'),
          fetch('/api/admin/orders?limit=5'),
          fetch('/api/admin/products?lowStock=true'),
          fetch('/api/admin/reports/sales?range=7'),
        ]);

        if (statsRes.ok) setStats(await statsRes.json());
        if (ordersRes.ok) setRecentOrders((await ordersRes.json()).orders || []);
        if (productsRes.ok) setLowStock((await productsRes.json()).products || []);
        if (trendRes.ok) {
          const trend = await trendRes.json();
          setSalesTrend(trend.trend || []);
          setStatusBreakdown(trend.statusBreakdown || []);
          setTopProducts(trend.topProducts || []);
        }
      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader><Skeleton className="h-4 w-24" /></CardHeader>
              <CardContent><Skeleton className="h-8 w-32" /></CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card><CardHeader><Skeleton className="h-6 w-40" /></CardHeader><CardContent><Skeleton className="h-64" /></CardContent></Card>
          <Card><CardHeader><Skeleton className="h-6 w-40" /></CardHeader><CardContent><Skeleton className="h-64" /></CardContent></Card>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'todaySales',
      value: `$${(stats?.todaySales || 0).toLocaleString()}`,
      icon: DollarSign,
      change: '+12.5%',
      up: true,
    },
    {
      label: 'todayOrders',
      value: String(stats?.todayOrders || 0),
      icon: ShoppingCart,
      change: '+8.2%',
      up: true,
    },
    {
      label: 'newCustomers',
      value: String(stats?.newCustomers || 0),
      icon: Users,
      change: '+5.4%',
      up: true,
    },
    {
      label: 'totalRevenue',
      value: `$${(stats?.allTimeSales || 0).toLocaleString()}`,
      icon: Package,
      change: `${stats?.lowStock || 0} low`,
      up: (stats?.lowStock || 0) === 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Card key={idx}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.label}
                </CardTitle>
                <div className="rounded-full bg-primary/10 p-2">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
                <div className={`mt-1 flex items-center text-xs ${card.up ? 'text-green-600' : 'text-red-600'}`}>
                  {card.up ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                  {card.change}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Alerts */}
      {(stats && (stats.lowStock > 0 || stats.outOfStock > 0)) && (
        <Card className="border-yellow-300 bg-yellow-50">
          <CardContent className="flex items-center gap-3 py-4">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <div className="flex-1 text-sm text-yellow-800">
              <span className="font-semibold">{stats.lowStock}</span> products low on stock and{' '}
              <span className="font-semibold">{stats.outOfStock}</span> out of stock.
            </div>
            <Button variant="outline" size="sm" asChild>
              <a href="/admin/products?filter=lowStock">Review</a>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sales Trend (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="sales" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusBreakdown.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Orders</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <a href="/admin/orders">View All <ArrowRight className="ml-1 h-3 w-3" /></a>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentOrders.length === 0 && (
                <p className="text-sm text-muted-foreground">No orders yet.</p>
              )}
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground truncate">{order.email}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge className={statusColors[order.status] || ''}>
                      {statusLabels[order.status] || order.status}
                    </Badge>
                    <span className="text-sm font-semibold">${Number(order.total).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Low Stock Products</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <a href="/admin/products?filter=lowStock">Review <ArrowRight className="ml-1 h-3 w-3" /></a>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStock.length === 0 && (
                <p className="text-sm text-muted-foreground">All products are well stocked.</p>
              )}
              {lowStock.map((product) => (
                <div key={product.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">SKU: {product.id.slice(0, 8)}</p>
                  </div>
                  <Badge variant={product.stock <= 0 ? 'destructive' : 'secondary'}>
                    {product.stock} left
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Button className="justify-start" asChild>
              <a href="/admin/products/new"><Plus className="mr-2 h-4 w-4" /> Add Product</a>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <a href="/admin/categories/new"><Plus className="mr-2 h-4 w-4" /> Add Category</a>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <a href="/admin/orders"><ShoppingCart className="mr-2 h-4 w-4" /> View Orders</a>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <a href="/admin/customers"><Users className="mr-2 h-4 w-4" /> View Customers</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}