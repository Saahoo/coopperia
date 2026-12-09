'use client';

import { useEffect, useState, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  LayoutDashboard,
  Package,
  MapPin,
  CreditCard,
  Heart,
  Star,
  RotateCcw,
  Bell,
  Settings,
  Shield,
  HelpCircle,
  LogOut,
  Menu,
  X,
  PackageOpen,
} from 'lucide-react';
import { useSupabaseAuth } from '@/lib/supabase/provider';

const AUTH_PAGES = ['/login', '/register', '/forgot-password', '/reset-password'];

type NavItem = { href: string; label: string; icon: any };

export function AccountShell({ children }: { children: React.ReactNode }) {
  const { locale } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { signOut } = useSupabaseAuth();

  const isAuthPage = AUTH_PAGES.some((p) => pathname.includes(p));

  useEffect(() => {
    if (isAuthPage) {
      setAuthed(true);
      return;
    }
    let cancelled = false;
    fetch('/api/account/me')
      .then((r) => {
        if (r.ok) {
          if (!cancelled) setAuthed(true);
        } else {
          if (!cancelled) {
            setAuthed(false);
            router.replace(`/${locale}/account/login?callbackUrl=${encodeURIComponent(pathname)}`);
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAuthed(false);
          router.replace(`/${locale}/account/login?callbackUrl=${encodeURIComponent(pathname)}`);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthPage, pathname, router]);

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <div className="w-full max-w-md space-y-3 p-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!authed) {
    return null; // redirecting
  }

  const sections: { title: string; items: NavItem[] }[] = [
    {
      title: 'main',
      items: [
        { href: `/${locale}/account`, label: 'dashboard', icon: LayoutDashboard },
        { href: `/${locale}/account/orders`, label: 'orders', icon: Package },
        { href: `/${locale}/account/wishlist`, label: 'wishlist', icon: Heart },
      ],
    },
    {
      title: 'account',
      items: [
        { href: `/${locale}/account/addresses`, label: 'addresses', icon: MapPin },
        { href: `/${locale}/account/payment-methods`, label: 'paymentMethods', icon: CreditCard },
        { href: `/${locale}/account/reviews`, label: 'reviews', icon: Star },
        { href: `/${locale}/account/returns`, label: 'returns', icon: RotateCcw },
        { href: `/${locale}/account/notifications`, label: 'notifications', icon: Bell },
      ],
    },
    {
      title: 'settings',
      items: [
        { href: `/${locale}/account/settings`, label: 'settings', icon: Settings },
        { href: `/${locale}/account/security`, label: 'security', icon: Shield },
        { href: `/${locale}/account/support`, label: 'support', icon: HelpCircle },
      ],
    },
  ];

  const isActive = (href: string) =>
    href === `/${locale}/account` ? pathname === `/${locale}/account` : pathname.startsWith(href);

  const navLink = (item: NavItem) => {
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileOpen(false)}
        className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          active
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
        }`}
      >
        <item.icon className="h-5 w-5 shrink-0" />
        <span className="truncate">{getT(locale, `account.${item.label}`)}</span>
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 border-r border-border bg-card min-h-screen sticky top-0 h-screen">
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          <Link href={`/${locale}/account`} className="font-playfair text-xl font-bold text-foreground">
            coopperia<span className="text-primary">.art</span>
            <span className="ml-1 text-xs text-muted-foreground font-normal">{getT(locale, 'account.title')}</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {sections.map((section) => (
            <div key={section.title} className="mb-4">
              <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {getT(locale, `account.${section.title}`)}
              </p>
              <nav className="flex flex-col gap-1">{section.items.map(navLink)}</nav>
            </div>
          ))}
        </div>
        <div className="border-t border-border p-3">
          <Button
            variant="ghost"
            className="w-full justify-start min-h-[44px] text-muted-foreground"
            onClick={async () => { await signOut(); window.location.href = '/'; }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {getT(locale, 'auth.logout')}
          </Button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="lg:hidden sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 backdrop-blur px-4">
        <Link href={`/${locale}/account`} className="font-playfair text-lg font-bold">
          coopperia<span className="text-primary">.art</span>
        </Link>
        <Button variant="ghost" size="icon" className="min-w-[44px] min-h-[44px]" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/40" onClick={() => setMobileOpen(false)}>
          <div className="absolute left-0 top-0 h-full w-72 bg-card shadow-lg overflow-y-auto pt-20" onClick={(e) => e.stopPropagation()}>
            <nav className="flex flex-col gap-1 p-3">
              {sections.flatMap((s) => s.items).map(navLink)}
            </nav>
            <div className="border-t border-border p-3">
              <Button variant="ghost" className="w-full justify-start min-h-[44px]" onClick={async () => { await signOut(); window.location.href = '/'; }}>
                <LogOut className="mr-2 h-4 w-4" />
                {getT(locale, 'auth.logout')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 min-w-0 pb-24 lg:pb-8">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-background/95 backdrop-blur">
        <div className="grid grid-cols-5">
          {[
            { href: `/${locale}/account`, icon: LayoutDashboard, label: 'home' },
            { href: `/${locale}/account/orders`, icon: Package, label: 'orders' },
            { href: `/${locale}/account/wishlist`, icon: Heart, label: 'wishlist' },
            { href: `/${locale}/account/notifications`, icon: Bell, label: 'notifications' },
            { href: `/${locale}/account/settings`, icon: Settings, label: 'account' },
          ].map((item) => {
            const active = isActive(item.href);
            return (
              <Link key={item.label} href={item.href} className={`flex flex-col items-center gap-1 py-2.5 text-[10px] ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                <item.icon className="h-5 w-5" />
                {getT(locale, `account.${item.label}`)}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}