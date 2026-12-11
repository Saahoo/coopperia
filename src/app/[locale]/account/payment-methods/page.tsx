'use client';

import { useEffect, useState, useCallback } from 'react';
import { useLocale } from '@/lib/use-locale';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { CreditCard, Plus, Star, Trash2, Lock } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentMethod {
  id: string;
  provider: string;
  brand: string | null;
  last4: string;
  expMonth: number | null;
  expYear: number | null;
  isDefault: boolean;
}

const BRANDS = ['Visa', 'Mastercard', 'American Express', 'Discover', 'PayPal', 'Other'];

export default function PaymentMethodsPage() {
  const locale = useLocale();
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [form, setForm] = useState({ brand: 'Visa', last4: '', expMonth: '12', expYear: String(new Date().getFullYear() + 2), provider: 'stripe', token: '', isDefault: false });
  const [saving, setSaving] = useState(false);

  const fetchMethods = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/account/payment-methods');
      const data = await res.json();
      setMethods(data.methods || []);
    } catch {
      toast.error(getT(locale, 'account.paymentPage.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchMethods(); }, [fetchMethods]);

  // In a real app, `token` comes from Stripe/iYZico/PayTR tokenization (never raw PAN).
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Demo tokenization: simulate a provider token from the PAN last4 + expiry
    const token = `tok_demo_${form.last4}_${Date.now()}`;
    setSaving(true);
    try {
      const res = await fetch('/api/account/payment-methods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, token }),
      });
      if (!res.ok) throw new Error();
      toast.success(getT(locale, 'account.paymentPage.added'));
      setDialog(false);
      fetchMethods();
    } catch {
      toast.error(getT(locale, 'account.paymentPage.addError'));
    } finally {
      setSaving(false);
    }
  };

  const setDefault = async (id: string) => {
    try {
      const res = await fetch(`/api/account/payment-methods/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDefault: true }),
      });
      if (!res.ok) throw new Error();
      toast.success(getT(locale, 'account.paymentPage.defaultUpdated'));
      fetchMethods();
    } catch {
      toast.error(getT(locale, 'account.paymentPage.defaultError'));
    }
  };

  const remove = async (id: string) => {
    if (!confirm(getT(locale, 'account.paymentPage.deleteConfirm'))) return;
    try {
      const res = await fetch(`/api/account/payment-methods/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success(getT(locale, 'account.paymentPage.deleted'));
      fetchMethods();
    } catch {
      toast.error(getT(locale, 'account.paymentPage.deleteError'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.paymentMethods')}</h1>
          <p className="text-sm text-muted-foreground">
          {methods.length} {getT(locale, 'account.paymentPage.count')}
        </p>
        </div>
        <Button onClick={() => setDialog(true)}><Plus className="mr-2 h-4 w-4" />{getT(locale, 'account.paymentPage.addCard')}</Button>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-200">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" />
        {getT(locale, 'account.paymentPage.secureNote')}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map(i => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      ) : methods.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <CreditCard className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{getT(locale, 'account.paymentPage.empty')}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {methods.map((m) => (
            <div key={m.id} className="rounded-xl border bg-card p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-14 items-center justify-center rounded-md bg-primary/10">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{m.brand || getT(locale, 'account.paymentPage.card')} •••• {m.last4}</p>
                    <p className="text-xs text-muted-foreground">
                      {m.expMonth}/{String(m.expYear).slice(-2)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {!m.isDefault && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDefault(m.id)} title={getT(locale, 'account.paymentPage.setDefault')}>
                      <Star className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => remove(m.id)} title={getT(locale, 'account.paymentPage.delete')}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              {m.isDefault && <Badge variant="default" className="mt-3">{getT(locale, 'account.paymentPage.default')}</Badge>}
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{getT(locale, 'account.paymentPage.addTitle')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-md border bg-muted/50 p-3 text-xs text-muted-foreground">
              {getT(locale, 'account.paymentPage.demoNote')}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="brand">{getT(locale, 'account.paymentPage.brand')}</Label>
                <Select value={form.brand} onValueChange={(v) => setForm(f => ({ ...f, brand: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{BRANDS.map(b => <SelectItem key={b} value={b}>{b === 'Other' ? getT(locale, 'account.paymentPage.other') : b}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="last4">{getT(locale, 'account.paymentPage.last4')}</Label>
                <Input id="last4" inputMode="numeric" maxLength={4} value={form.last4} onChange={(e) => setForm(f => ({ ...f, last4: e.target.value.replace(/\D/g, '') }))} required />
              </div>
              <div>
                <Label htmlFor="expMonth">{getT(locale, 'account.paymentPage.expMonth')}</Label>
                <Input id="expMonth" inputMode="numeric" maxLength={2} value={form.expMonth} onChange={(e) => setForm(f => ({ ...f, expMonth: e.target.value.replace(/\D/g, '') }))} required />
              </div>
              <div>
                <Label htmlFor="expYear">{getT(locale, 'account.paymentPage.expYear')}</Label>
                <Input id="expYear" inputMode="numeric" maxLength={4} value={form.expYear} onChange={(e) => setForm(f => ({ ...f, expYear: e.target.value.replace(/\D/g, '') }))} required />
              </div>
            </div>
            <input type="hidden" value={form.provider} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialog(false)}>{getT(locale, 'account.paymentPage.cancel')}</Button>
              <Button type="submit" disabled={saving}>{saving ? getT(locale, 'account.paymentPage.saving') : getT(locale, 'account.paymentPage.add')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}