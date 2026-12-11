'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/lib/use-locale';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger,
} from '@/components/ui/dialog';
import { User, Shield, Download, Trash2, Loader2, KeyRound, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useSupabaseAuth } from '@/lib/supabase/provider';

export default function SettingsPage() {
  const locale = useLocale();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', email: '' });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { signOut } = useSupabaseAuth();

  const fetchUser = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/account/settings');
      const data = await res.json();
      setUser(data.user);
      if (data.user) setForm({ name: data.user.name || '', email: data.user.email });
    } catch {
      toast.error(getT(locale, 'account.settingsPage.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchUser(); }, [fetchUser]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/account/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email }),
      });
      if (!res.ok) throw new Error();
      toast.success(getT(locale, 'account.settingsPage.profileUpdated'));
      fetchUser();
    } catch {
      toast.error(getT(locale, 'account.settingsPage.profileError'));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) {
      toast.error(getT(locale, 'account.settingsPage.passwordsMismatch'));
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/account/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: pw.current, newPassword: pw.next }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success(getT(locale, 'account.settingsPage.passwordChanged'));
      setPw({ current: '', next: '', confirm: '' });
    } catch (e: any) {
      toast.error(e.message || getT(locale, 'account.settingsPage.passwordError'));
    } finally {
      setSaving(false);
    }
  };

  const exportData = async () => {
    setExporting(true);
    try {
      const res = await fetch('/api/account/data-export');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'copperia-data-export.json';
      a.click();
      URL.revokeObjectURL(url);
      toast.success(getT(locale, 'account.settingsPage.exportSuccess'));
    } catch {
      toast.error(getT(locale, 'account.settingsPage.exportError'));
    } finally {
      setExporting(false);
    }
  };

  const deleteAccount = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/account/settings', { method: 'DELETE' });
      if (!res.ok) throw new Error();
      await signOut();
      window.location.href = `/${locale}`;
    } catch {
      toast.error(getT(locale, 'account.settingsPage.deleteAccountError'));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.settings')}</h1>
        <p className="text-sm text-muted-foreground">{getT(locale, 'account.settingsPage.subtitle')}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Profile */}
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">{getT(locale, 'account.settingsPage.personalInfo')}</h2>
          </div>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{getT(locale, 'account.settingsPage.fullName')}</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">{getT(locale, 'account.settingsPage.email')}</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <Button type="submit" disabled={saving}>{saving ? getT(locale, 'account.settingsPage.saving') : getT(locale, 'account.settingsPage.saveProfile')}</Button>
          </form>
        </div>

        {/* Change password */}
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">{getT(locale, 'account.settingsPage.changePassword')}</h2>
          </div>
          <form onSubmit={changePassword} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="cur">{getT(locale, 'account.settingsPage.currentPassword')}</Label>
              <Input id="cur" type="password" value={pw.current} onChange={(e) => setPw(p => ({ ...p, current: e.target.value }))} required autoComplete="current-password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="next">{getT(locale, 'account.settingsPage.newPassword')}</Label>
              <Input id="next" type="password" value={pw.next} onChange={(e) => setPw(p => ({ ...p, next: e.target.value }))} required minLength={8} autoComplete="new-password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">{getT(locale, 'account.settingsPage.confirmNewPassword')}</Label>
              <Input id="confirm" type="password" value={pw.confirm} onChange={(e) => setPw(p => ({ ...p, confirm: e.target.value }))} required minLength={8} autoComplete="new-password" />
            </div>
            <Button type="submit" disabled={saving}>{saving ? getT(locale, 'account.settingsPage.updating') : getT(locale, 'account.settingsPage.updatePassword')}</Button>
          </form>
        </div>
      </div>

      {/* Preferences: language / 2FA status / data */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-2 flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">{getT(locale, 'account.settingsPage.language')}</h2>
          </div>
          <p className="text-sm text-muted-foreground">{getT(locale, 'account.settingsPage.languageDesc')}</p>
          <Badge className="mt-2" variant="secondary">{locale === 'tr' ? getT(locale, 'account.settingsPage.turkish') : getT(locale, 'account.settingsPage.english')}</Badge>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="mb-2 flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">{getT(locale, 'account.settingsPage.twoFactor')}</h2>
          </div>
          <p className="text-sm text-muted-foreground">{getT(locale, 'account.settingsPage.twoFactorDesc')}</p>
          <Badge className="mt-2" variant={user?.twoFactorEnabled ? 'default' : 'secondary'}>
            {user?.twoFactorEnabled ? getT(locale, 'account.settingsPage.enabled') : getT(locale, 'account.settingsPage.disabled')}
          </Badge>
          <p className="mt-2 text-xs text-muted-foreground">{getT(locale, 'account.settingsPage.manageSecurity')}</p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="mb-2 flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">{getT(locale, 'account.settingsPage.yourData')}</h2>
          </div>
          <p className="text-sm text-muted-foreground">{getT(locale, 'account.settingsPage.dataDesc')}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={exportData} disabled={exporting}>
            <Download className="mr-2 h-4 w-4" />{exporting ? getT(locale, 'account.settingsPage.exporting') : getT(locale, 'account.settingsPage.downloadData')}
          </Button>
        </div>
      </div>

      {/* Danger zone */}
      <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-5">
        <div className="flex items-center gap-2">
          <Trash2 className="h-5 w-5 text-destructive" />
          <h2 className="font-semibold text-destructive">{getT(locale, 'account.settingsPage.deleteAccount')}</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {getT(locale, 'account.settingsPage.deleteDesc')}
        </p>
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive" size="sm" className="mt-3">{getT(locale, 'account.settingsPage.deleteMyAccount')}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{getT(locale, 'account.settingsPage.confirmDelete')}</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              {getT(locale, 'account.settingsPage.deleteConfirmDesc')}
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteOpen(false)}>{getT(locale, 'account.settingsPage.cancel')}</Button>
              <Button variant="destructive" onClick={deleteAccount} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {getT(locale, 'account.settingsPage.deletePermanently')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}