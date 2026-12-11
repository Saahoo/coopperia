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
import { MapPin, Plus, Pencil, Trash2, Star } from 'lucide-react';
import { toast } from 'sonner';

interface Address {
  id: string;
  name: string;
  street: string;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  phone: string | null;
  isDefault: boolean;
}

const empty = { name: '', street: '', city: '', state: '', postalCode: '', country: 'Turkey', phone: '', isDefault: false };

export default function AddressesPage() {
  const locale = useLocale();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const fetchAddresses = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/account/addresses');
      const data = await res.json();
      setAddresses(data.addresses || []);
    } catch {
      toast.error(getT(locale, 'account.addressesPage.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchAddresses(); }, [fetchAddresses]);

  const openNew = () => {
    setEditing(null);
    setForm(empty);
    setDialog(true);
  };

  const openEdit = (a: Address) => {
    setEditing(a);
    setForm({
      name: a.name, street: a.street, city: a.city, state: a.state || '',
      postalCode: a.postalCode, country: a.country, phone: a.phone || '', isDefault: a.isDefault,
    });
    setDialog(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/account/addresses/${editing.id}` : '/api/account/addresses';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success(editing ? getT(locale, 'account.addressesPage.updated') : getT(locale, 'account.addressesPage.added'));
      setDialog(false);
      fetchAddresses();
    } catch (e: any) {
      toast.error(e.message || getT(locale, 'account.addressesPage.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const setDefault = async (a: Address) => {
    try {
      const res = await fetch(`/api/account/addresses/${a.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDefault: true }),
      });
      if (!res.ok) throw new Error();
      toast.success(getT(locale, 'account.addressesPage.updated'));
      fetchAddresses();
    } catch {
      toast.error(getT(locale, 'account.addressesPage.saveError'));
    }
  };

  const remove = async (a: Address) => {
    if (!confirm(getT(locale, 'account.addressesPage.deleteConfirm'))) return;
    try {
      const res = await fetch(`/api/account/addresses/${a.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success(getT(locale, 'account.addressesPage.deleted'));
      fetchAddresses();
    } catch {
      toast.error(getT(locale, 'account.addressesPage.deleteError'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.addresses')}</h1>
          <p className="text-sm text-muted-foreground">
          {addresses.length} {getT(locale, 'account.addressesPage.count')}
        </p>
      </div>
      <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" />{getT(locale, 'account.addressesPage.add')}</Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <MapPin className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{getT(locale, 'account.addressesPage.empty')}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <div key={a.id} className="rounded-xl border bg-card p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <p className="font-medium">{a.name}</p>
                  {a.isDefault && <Badge variant="default">{getT(locale, 'account.addressesPage.default')}</Badge>}
                </div>
                <div className="flex gap-1">
                  {!a.isDefault && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDefault(a)} title={getT(locale, 'account.addressesPage.setDefault')}>
                      <Star className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(a)} title={getT(locale, 'account.addressesPage.edit')}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => remove(a)} title={getT(locale, 'account.addressesPage.delete')}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {a.street}, {a.city}{a.state ? `, ${a.state}` : ''}, {a.postalCode}<br />
                {a.country}{a.phone ? ` · ${a.phone}` : ''}
              </p>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? getT(locale, 'account.addressesPage.editTitle') : getT(locale, 'account.addressesPage.newTitle')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">{getT(locale, 'account.addressesPage.labelName')}</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required placeholder={getT(locale, 'account.addressesPage.placeholderHome')} />
              </div>
              <div>
                <Label htmlFor="phone">{getT(locale, 'account.addressesPage.phone')}</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label htmlFor="street">{getT(locale, 'account.addressesPage.street')}</Label>
              <Input id="street" value={form.street} onChange={(e) => setForm(f => ({ ...f, street: e.target.value }))} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">{getT(locale, 'account.addressesPage.city')}</Label>
                <Input id="city" value={form.city} onChange={(e) => setForm(f => ({ ...f, city: e.target.value }))} required />
              </div>
              <div>
                <Label htmlFor="state">{getT(locale, 'account.addressesPage.state')}</Label>
                <Input id="state" value={form.state} onChange={(e) => setForm(f => ({ ...f, state: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="postalCode">{getT(locale, 'account.addressesPage.postalCode')}</Label>
                <Input id="postalCode" value={form.postalCode} onChange={(e) => setForm(f => ({ ...f, postalCode: e.target.value }))} required />
              </div>
              <div>
                <Label htmlFor="country">{getT(locale, 'account.addressesPage.country')}</Label>
                <Input id="country" value={form.country} onChange={(e) => setForm(f => ({ ...f, country: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialog(false)}>{getT(locale, 'account.addressesPage.cancel')}</Button>
              <Button type="submit" disabled={saving}>{saving ? getT(locale, 'account.addressesPage.saving') : getT(locale, 'account.addressesPage.save')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}