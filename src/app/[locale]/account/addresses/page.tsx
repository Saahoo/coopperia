'use client';

import { useEffect, useState, useCallback } from 'react';
import { useStore } from '@/lib/store';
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
  const { locale } = useStore();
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
      toast.error('Failed to load addresses');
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
      toast.success(editing ? 'Address updated' : 'Address added');
      setDialog(false);
      fetchAddresses();
    } catch (e: any) {
      toast.error(e.message || 'Failed to save address');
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
      toast.success('Default address updated');
      fetchAddresses();
    } catch {
      toast.error('Failed');
    }
  };

  const remove = async (a: Address) => {
    if (!confirm('Delete this address?')) return;
    try {
      const res = await fetch(`/api/account/addresses/${a.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success('Address deleted');
      fetchAddresses();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.addresses')}</h1>
          <p className="text-sm text-muted-foreground">{addresses.length} addresses</p>
        </div>
        <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" />Add address</Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <MapPin className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No addresses yet</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <div key={a.id} className="rounded-xl border bg-card p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <p className="font-medium">{a.name}</p>
                  {a.isDefault && <Badge variant="default">Default</Badge>}
                </div>
                <div className="flex gap-1">
                  {!a.isDefault && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDefault(a)} title="Set default">
                      <Star className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(a)} title="Edit">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => remove(a)} title="Delete">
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
            <DialogTitle>{editing ? 'Edit Address' : 'New Address'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Label / Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Home" />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label htmlFor="street">Street</Label>
              <Input id="street" value={form.street} onChange={(e) => setForm(f => ({ ...f, street: e.target.value }))} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">City</Label>
                <Input id="city" value={form.city} onChange={(e) => setForm(f => ({ ...f, city: e.target.value }))} required />
              </div>
              <div>
                <Label htmlFor="state">State / Province</Label>
                <Input id="state" value={form.state} onChange={(e) => setForm(f => ({ ...f, state: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="postalCode">Postal code</Label>
                <Input id="postalCode" value={form.postalCode} onChange={(e) => setForm(f => ({ ...f, postalCode: e.target.value }))} required />
              </div>
              <div>
                <Label htmlFor="country">Country</Label>
                <Input id="country" value={form.country} onChange={(e) => setForm(f => ({ ...f, country: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}