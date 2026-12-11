'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from '@/lib/use-locale';
import { t as getT } from '@/i18n';
import { formatPrice } from '@/lib/format';
import { OrderStatusBadge } from './components';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Package, Truck, CheckCircle2, Heart, MapPin, CreditCard, Bell, Star, RotateCcw,
  ArrowRight, ShoppingBag, Sparkles, Shield, ChevronRight, PackageOpen, MapPin as MapPinIcon,
} from 'lucide-react';

interface OrderSummary {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  currency: string;
  createdAt: string;
  itemCount: number;
  thumbnail: string | null;
}

export default function AccountDashboard() {
  const locale = useLocale();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [stats, setStats] = useState({ total: 0, inTransit: 0, delivered: 0 });
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      setIsLoading(true);
      const [meRes, ordersRes, wishRes] = await Promise.all([
        fetch('/api/account/me'),
        fetch('/api/account/orders?limit=20'),
        fetch('/api/account/wishlist'),
      ]);
      const me = await meRes.json();
      const ordersData = await ordersRes.json();
      const wish = await wishRes.json();

      setUser(me.user);
      const list: OrderSummary[] = ordersData.orders || [];
      setOrders(list);
      setStats({
        total: ordersData.total || list.length,
        inTransit: list.filter(o => ['SHIPPED', 'ON_THE_WAY'].includes(o.status)).length,
        delivered: list.filter(o => o.status === 'DELIVERED').length,
      });
      setWishlistCount((wish.items || []).length);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const recent = orders.slice(0, 5);
  const greeting = user?.name
    ? `${getT(locale, 'dashboardPage.greeting')}, ${user.name.split(' ')[0]}`
    : getT(locale, 'dashboardPage.greeting');

  const quickLinks = [
    { href: `/${locale}/account/orders`, icon: Package, label: 'orders' },
    { href: `/${locale}/account/wishlist`, icon: Heart, label: 'wishlist' },
    { href: `/${locale}/account/addresses`, icon: MapPin, label: 'addresses' },
    { href: `/${locale}/account/payment-methods`, icon: CreditCard, label: 'paymentMethods' },
    { href: `/${locale}/account/notifications`, icon: Bell, label: 'notifications' },
    { href: `/${locale}/account/reviews`, icon: Star, label: 'reviews' },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="font-playfair text-2xl font-bold sm:text-3xl">{greeting}</h1>
        <p className="text-sm text-muted-foreground">{user?.email}</p>
      </div>

      {/* Promotional banners */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href={`/${locale}/shop?sale=true`} className="group relative overflow-hidden rounded-xl bg-primary p-5 text-primary-foreground">
          <Sparkles className="mb-2 h-6 w-6" />
          <h3 className="font-playfair text-lg font-semibold">{getT(locale, 'dashboardPage.summerSale')}</h3>
          <p className="text-sm opacity-90">{getT(locale, 'dashboardPage.summerSaleDesc')}</p>
          <span className="mt-2 inline-flex items-center text-sm font-medium">
            {getT(locale, 'dashboardPage.shopSale')} <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </span>
        </Link>
        <Link href={`/${locale}/shop?new=true`} className="group relative overflow-hidden rounded-xl border bg-card p-5">
          <PackageOpen className="mb-2 h-6 w-6 text-primary" />
          <h3 className="font-playfair text-lg font-semibold">{getT(locale, 'dashboardPage.newArrivals')}</h3>
          <p className="text-sm text-muted-foreground">{getT(locale, 'dashboardPage.newArrivalsDesc')}</p>
          <span className="mt-2 inline-flex items-center text-sm font-medium">
            {getT(locale, 'dashboardPage.explore')} <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-muted-foreground"><Package className="h-4 w-4" /><span className="text-xs">{getT(locale, 'dashboardPage.totalOrders')}</span></div>
          <p className="mt-2 text-2xl font-semibold">{stats.total}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-muted-foreground"><Truck className="h-4 w-4" /><span className="text-xs">{getT(locale, 'dashboardPage.onTheWay')}</span></div>
          <p className="mt-2 text-2xl font-semibold">{stats.inTransit}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-4 w-4" /><span className="text-xs">{getT(locale, 'dashboardPage.delivered')}</span></div>
          <p className="mt-2 text-2xl font-semibold">{stats.delivered}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-2 text-muted-foreground"><Heart className="h-4 w-4" /><span className="text-xs">{getT(locale, 'dashboardPage.wishlist')}</span></div>
          <p className="mt-2 text-2xl font-semibold">{wishlistCount}</p>
        </div>
      </div>

      {/* Quick links + Recent orders */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 lg:col-span-1">
          <h2 className="mb-3 font-semibold">{getT(locale, 'dashboardPage.quickLinks')}</h2>
          <div className="grid grid-cols-2 gap-2">
            {quickLinks.map((l) => (
              <Link key={l.href} href={l.href} className="flex items-center gap-2 rounded-lg border p-3 text-sm hover:bg-accent">
                <l.icon className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{getT(locale, `account.${l.label}`)}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl border bg-card lg:col-span-2">
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="font-semibold">{getT(locale, 'dashboardPage.recentOrders')}</h2>
            <Link href={`/${locale}/account/orders`} className="flex items-center text-sm text-primary hover:underline">
              {getT(locale, 'dashboardPage.viewAll')} <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {getT(locale, 'dashboardPage.noOrders')}{' '}
              <Link href={`/${locale}/shop`} className="text-primary hover:underline">
                {getT(locale, 'dashboardPage.startShopping')}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/${locale}/account/orders/${o.id}`} className="flex items-center gap-3 p-3 hover:bg-accent/50">
                    {o.thumbnail ? (
                      <Image src={o.thumbnail} alt="" width={48} height={48} className="h-12 w-12 rounded-md object-cover" />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted"><Package className="h-5 w-5 text-muted-foreground" /></div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{o.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(o.createdAt).toLocaleDateString(locale)} · {o.itemCount}{' '}
                        {getT(locale, 'dashboardPage.items')}
                      </p>
                    </div>
                    <OrderStatusBadge status={o.status} locale={locale} />
                    <span className="text-sm font-medium">{formatPrice(o.total, locale)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Security/privacy note */}
      <div className="flex items-start gap-3 rounded-xl border bg-card p-4 text-sm">
        <Shield className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="text-muted-foreground">
          <p className="font-medium text-foreground">{getT(locale, 'dashboardPage.dataSafe')}</p>
          <p>{getT(locale, 'dashboardPage.dataSafeDesc')}</p>
        </div>
      </div>
    </div>
  );
}