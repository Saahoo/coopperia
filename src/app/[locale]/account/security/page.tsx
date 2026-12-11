'use client';

import { useEffect, useState, useCallback } from 'react';
import { useLocale } from '@/lib/use-locale';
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
  const locale = useLocale();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/account/security');
      const data = await res.json();
      setSessions(data.sessions || []);
    } catch {
      toast.error(getT(locale, 'account.securityPage.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const revoke = async (id: string) => {
    try {
      const res = await fetch(`/api/account/security?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success(getT(locale, 'account.securityPage.revokeSuccess'));
      fetchSessions();
    } catch {
      toast.error(getT(locale, 'account.securityPage.revokeError'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.security')}</h1>
        <p className="text-sm text-muted-foreground">{getT(locale, 'account.securityPage.subtitle')}</p>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <div className="mb-3 flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">{getT(locale, 'account.securityPage.activeSessions')}</h2>
        </div>
        <p className="mb-3 text-sm text-muted-foreground">
          {getT(locale, 'account.securityPage.sessionsDesc')}
        </p>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">{getT(locale, 'account.securityPage.noSessions')}</p>
        ) : (
          <div className="space-y-2">
            {sessions.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3">
                <div className="flex items-center gap-3">
                  <Monitor className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{s.device || getT(locale, 'account.securityPage.unknownDevice')}</p>
                      {s.current && <Badge variant="default">{getT(locale, 'account.securityPage.thisDevice')}</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {s.ip || '—'} · {getT(locale, 'account.securityPage.lastActive')} {new Date(s.lastActive).toLocaleString()}
                    </p>
                  </div>
                </div>
                {!s.current && (
                  <Button variant="ghost" size="sm" onClick={() => revoke(s.id)}>
                    <Trash2 className="mr-1 h-4 w-4" />{getT(locale, 'account.securityPage.revoke')}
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
          <p className="text-sm font-medium">{getT(locale, 'account.securityPage.twoFactor')}</p>
          <p className="text-xs text-muted-foreground">{getT(locale, 'account.securityPage.manageSettings')}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <Globe className="mb-2 h-5 w-5 text-primary" />
          <p className="text-sm font-medium">{getT(locale, 'account.securityPage.secureConnection')}</p>
          <p className="text-xs text-muted-foreground">{getT(locale, 'account.securityPage.https')}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <MapPin className="mb-2 h-5 w-5 text-primary" />
          <p className="text-sm font-medium">{getT(locale, 'account.securityPage.loginHistory')}</p>
          <p className="text-xs text-muted-foreground">{getT(locale, 'account.securityPage.trackedPerSession')}</p>
        </div>
      </div>
    </div>
  );
}