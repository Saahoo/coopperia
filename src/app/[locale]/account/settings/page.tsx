'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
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
  const { locale } = useStore();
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
      toast.error('Failed to load settings');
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
      toast.success('Profile updated');
      fetchUser();
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) {
      toast.error('Passwords do not match');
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
      toast.success('Password changed');
      setPw({ current: '', next: '', confirm: '' });
    } catch (e: any) {
      toast.error(e.message || 'Failed to change password');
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
      toast.success('Data exported');
    } catch {
      toast.error('Export failed');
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
      window.location.href = '/';
    } catch {
      toast.error('Failed to delete account');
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
        <p className="text-sm text-muted-foreground">Manage your profile and preferences</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Profile */}
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Personal information</h2>
          </div>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</Button>
          </form>
        </div>

        {/* Change password */}
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Change password</h2>
          </div>
          <form onSubmit={changePassword} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="cur">Current password</Label>
              <Input id="cur" type="password" value={pw.current} onChange={(e) => setPw(p => ({ ...p, current: e.target.value }))} required autoComplete="current-password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="next">New password</Label>
              <Input id="next" type="password" value={pw.next} onChange={(e) => setPw(p => ({ ...p, next: e.target.value }))} required minLength={8} autoComplete="new-password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm new password</Label>
              <Input id="confirm" type="password" value={pw.confirm} onChange={(e) => setPw(p => ({ ...p, confirm: e.target.value }))} required minLength={8} autoComplete="new-password" />
            </div>
            <Button type="submit" disabled={saving}>{saving ? 'Updating…' : 'Update password'}</Button>
          </form>
        </div>
      </div>

      {/* Preferences: language / 2FA status / data */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-2 flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Language</h2>
          </div>
          <p className="text-sm text-muted-foreground">Account &amp; notification language</p>
          <Badge className="mt-2" variant="secondary">{locale === 'tr' ? 'Turkish' : 'English'}</Badge>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="mb-2 flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Two-factor auth</h2>
          </div>
          <p className="text-sm text-muted-foreground">Extra login protection</p>
          <Badge className="mt-2" variant={user?.twoFactorEnabled ? 'default' : 'secondary'}>
            {user?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
          </Badge>
          <p className="mt-2 text-xs text-muted-foreground">Manage under Security.</p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="mb-2 flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Your data (GDPR/KVKK)</h2>
          </div>
          <p className="text-sm text-muted-foreground">Download a copy of your personal data.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={exportData} disabled={exporting}>
            <Download className="mr-2 h-4 w-4" />{exporting ? 'Exporting…' : 'Download data'}
          </Button>
        </div>
      </div>

      {/* Danger zone */}
      <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-5">
        <div className="flex items-center gap-2">
          <Trash2 className="h-5 w-5 text-destructive" />
          <h2 className="font-semibold text-destructive">Delete account</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Permanently deletes your account and data. This cannot be undone.
        </p>
        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive" size="sm" className="mt-3">Delete my account</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Are you sure?</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              This will permanently delete your account, orders history, and data. This action cannot be undone.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={deleteAccount} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Delete permanently
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}