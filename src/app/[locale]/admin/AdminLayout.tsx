'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { t as getT } from '@/i18n';
import { useStore } from '@/lib/store';
import { useSupabaseAuth } from '@/lib/supabase/provider';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  FileText,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
  Bell,
  Sparkles,
  Repeat2,
  Percent,
  BarChart3,
  Mail,
  Database,
  UserCog,
  LayoutTemplate,
} from 'lucide-react';
import { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';

interface AdminLayoutProps {
  children: ReactNode;
}

type NavSection = {
  title: string;
  items: { href: string; label: string; icon: any }[];
};

export function AdminLayout({ children }: AdminLayoutProps) {
  const { locale } = useStore();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sections: NavSection[] = [
    {
      title: 'main',
      items: [
        { href: '/admin', label: 'dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'catalog',
      items: [
        { href: '/admin/products', label: 'products', icon: Package },
        { href: '/admin/categories', label: 'categories', icon: FolderTree },
      ],
    },
    {
      title: 'commerce',
      items: [
        { href: '/admin/orders', label: 'orders', icon: ShoppingCart },
        { href: '/admin/customers', label: 'customers', icon: Users },
        { href: '/admin/subscriptions', label: 'subscriptions', icon: Repeat2 },
        { href: '/admin/promotions', label: 'promotions', icon: Percent },
      ],
    },
    {
      title: 'analytics',
      items: [
        { href: '/admin/reports', label: 'reports', icon: BarChart3 },
      ],
    },
    {
      title: 'content',
      items: [
        { href: '/admin/posts', label: 'posts', icon: FileText },
        { href: '/admin/content', label: 'websiteContent', icon: LayoutTemplate },
      ],
    },
    {
      title: 'system',
      items: [
        { href: '/admin/settings', label: 'settings', icon: Settings },
        { href: '/admin/email-templates', label: 'emailTemplates', icon: Mail },
        { href: '/admin/backups', label: 'backups', icon: Database },
        { href: '/admin/admin-users', label: 'adminUsers', icon: UserCog },
        { href: '/admin/audit-log', label: 'auditLog', icon: Shield },
      ],
    },
  ];

  const isActive = (href: string) =>
    href === '/admin'
      ? pathname === '/admin'
      : pathname.startsWith(href);

  const renderLink = (item: { href: string; label: string; icon: any }) => {
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
          active
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
        }`}
        onClick={() => setMobileOpen(false)}
      >
        <item.icon className="h-5 w-5 shrink-0" />
        <span className="truncate">{getT(locale, item.label)}</span>
      </Link>
    );
  };

  const { signOut } = useSupabaseAuth();

  const handleLogout = async () => {
    await signOut();
    window.location.href = `/${locale}/login`;
  };

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-card border-r border-border min-h-screen sticky top-0 h-screen">
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          <Link href="/admin" className="font-playfair text-xl font-bold text-foreground">
            coopperia<span className="text-primary">.art</span>
            <span className="ml-1 text-xs text-muted-foreground font-normal">Admin</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {sections.map((section) => (
            <div key={section.title} className="mb-4">
              <p className="px-3 mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {getT(locale, `admin.${section.title}`)}
              </p>
              <nav className="space-y-1">
                {section.items.map(renderLink)}
              </nav>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-border space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground rounded-lg hover:bg-accent"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            View Store
          </Link>
          <Button
            variant="outline"
            className="w-full"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {getT(locale, 'nav.logout')}
          </Button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden fixed top-4 left-4 z-50 min-w-[44px] min-h-[44px]">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="font-playfair text-lg flex items-center justify-between">
              <span>
                coopperia<span className="text-primary">.art</span> Admin
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded hover:bg-accent"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </SheetTitle>
          </SheetHeader>
          <div className="px-2 pb-4">
            {sections.map((section) => (
              <div key={section.title} className="mb-4">
                <p className="px-3 mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {getT(locale, `admin.${section.title}`)}
                </p>
                <nav className="space-y-1">{section.items.map(renderLink)}</nav>
              </div>
            ))}
            <Link
              href="/"
              className="flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground rounded-lg hover:bg-accent"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              View Store
            </Link>
            <Button
              variant="outline"
              className="w-full mt-2"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {getT(locale, 'nav.logout')}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="mb-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="font-playfair text-2xl font-bold text-foreground">
                {getT(locale, 'admin.dashboard')}
              </h1>
              <p className="text-muted-foreground text-sm">
                {new Date().toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US', {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                })}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Bell className="mr-2 h-4 w-4" />
                {getT(locale, 'admin.notifications')}
              </Button>
              <Badge variant="secondary" className="hidden sm:inline-flex">
                <Sparkles className="mr-1 h-3 w-3" />
                Super Admin
              </Badge>
            </div>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}