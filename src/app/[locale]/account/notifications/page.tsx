'use client';

import { useEffect, useState, useCallback } from 'react';
import { useLocale } from '@/lib/use-locale';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Bell, CheckCheck, Package, Tag, Info, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Notification {
  id: string;
  title: string;
  message: string | null;
  type: string;
  read: boolean;
  createdAt: string;
}

const TYPE_ICON: Record<string, any> = {
  order: Package,
  promotion: Tag,
  system: Info,
};

export default function NotificationsPage() {
  const locale = useLocale();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchNotifications = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (filter !== 'all') params.set('type', filter);
      const res = await fetch(`/api/account/notifications?${params.toString()}`);
      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      toast.error(getT(locale, 'account.notificationsPage.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const markRead = async (id: string) => {
    try {
      await fetch('/api/account/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      setUnreadCount(c => Math.max(0, c - 1));
    } catch { /* ignore */ }
  };

  const markAllRead = async () => {
    try {
      await fetch('/api/account/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      toast.success(getT(locale, 'account.notificationsPage.allReadSuccess'));
    } catch {
      toast.error(getT(locale, 'account.notificationsPage.markAllError'));
    }
  };

  const clearAll = async () => {
    if (!confirm(getT(locale, 'account.notificationsPage.clearConfirm'))) return;
    // No delete endpoint; mark all read instead for now
    await markAllRead();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.notifications')}</h1>
          <p className="text-sm text-muted-foreground">
          {unreadCount} {getT(locale, 'account.notificationsPage.unread')}
        </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={markAllRead}><CheckCheck className="mr-2 h-4 w-4" />{getT(locale, 'account.notificationsPage.markAllRead')}</Button>
          <Button variant="outline" onClick={clearAll}><Trash2 className="mr-2 h-4 w-4" />{getT(locale, 'account.notificationsPage.clear')}</Button>
        </div>
      </div>

      <div className="flex gap-2">
        {['all', 'order', 'promotion', 'system'].map(f => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? 'default' : 'outline'}
            onClick={() => setFilter(f)}
          >
            {getT(locale, `account.notificationsPage.filter${f.charAt(0).toUpperCase() + f.slice(1)}`)}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <Bell className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{getT(locale, 'account.notificationsPage.empty')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const Icon = TYPE_ICON[n.type] || Info;
            return (
              <button
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`flex w-full items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors hover:bg-accent/50 ${n.read ? '' : 'border-primary/40'}`}
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${n.read ? 'text-muted-foreground' : 'text-primary'}`} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{n.title}</p>
                    {!n.read && <Badge variant="default" className="text-[10px]">{getT(locale, 'account.notificationsPage.new')}</Badge>}
                  </div>
                  {n.message && <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}