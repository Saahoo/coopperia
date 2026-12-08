'use client';

import { useEffect, useState, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Shield, Smartphone, Globe, MapPin, Trash2, Monitor } from 'lucide-react';
import { toast } from 'sonner';

interface Session {
  id: string;
  device: string | null;
  ip: string | null;
  userAgent: string | null;
  current: boolean;
  createdAt: string;
  lastActive: string;
}

export default function SecurityPage() {
  const { locale } = useStore();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/account/security');
      const data = await res.json();
      setSessions(data.sessions || []);
    } catch {
      toast.error('Failed to load security info');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const revoke = async (id: string) => {
    try {
      const res = await fetch(`/api/account/security?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success('Session revoked');
      fetchSessions();
    } catch {
      toast.error('Failed to revoke session');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.security')}</h1>
        <p className="text-sm text-muted-foreground">Manage your login sessions and security</p>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <div className="mb-3 flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Active sessions</h2>
        </div>
        <p className="mb-3 text-sm text-muted-foreground">
          Review and manage devices signed into your account.
        </p>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No session information available.</p>
        ) : (
          <div className="space-y-2">
            {sessions.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
                <div className="flex items-center gap-3">
                  <Monitor className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{s.device || 'Unknown device'}</p>
                      {s.current && <Badge variant="default">This device</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {s.ip || '—'} · Last active {new Date(s.lastActive).toLocaleString()}
                    </p>
                  </div>
                </div>
                {!s.current && (
                  <Button variant="ghost" size="sm" onClick={() => revoke(s.id)}>
                    <Trash2 className="mr-1 h-4 w-4" />Revoke
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <Smartphone className="mb-2 h-5 w-5 text-primary" />
          <p className="text-sm font-medium">Two-factor auth</p>
          <p className="text-xs text-muted-foreground">Manage in Settings</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <Globe className="mb-2 h-5 w-5 text-primary" />
          <p className="text-sm font-medium">Secure connection</p>
          <p className="text-xs text-muted-foreground">HTTPS encrypted</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <MapPin className="mb-2 h-5 w-5 text-primary" />
          <p className="text-sm font-medium">Login history</p>
          <p className="text-xs text-muted-foreground">Tracked per session above</p>
        </div>
      </div>
    </div>
  );
}