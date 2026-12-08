'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Promotion {
  id: string;
  code: string;
  name: string;
  type: string;
  value: number;
  minOrderValue: number | null;
  maxDiscount: number | null;
  startsAt: string;
  endsAt: string | null;
  usageLimit: number | null;
  active: boolean;
}

const typeOptions = ['PERCENTAGE', 'FIXED'];

export function PromotionsManagement() {
  const { locale } = useStore();
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    code: '', name: '', type: 'PERCENTAGE', value: '10', minOrderValue: '',
    maxDiscount: '', startsAt: new Date().toISOString().split('T')[0], endsAt: '', usageLimit: '',
  });

  const fetchPromos = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({ limit: '20' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res = await fetch(`/api/admin/promotions?${params.toString()}`);
      const data = await res.json();
      setPromos(data.promotions || []);
    } catch {
      toast.error('Failed to load promotions');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchPromos(); }, [fetchPromos]);

  const openNew = () => {
    setEditing(null);
    setFormData({
      code: '', name: '', type: 'PERCENTAGE', value: '10', minOrderValue: '',
      maxDiscount: '', startsAt: new Date().toISOString().split('T')[0], endsAt: '', usageLimit: '',
    });
    setIsDialogOpen(true);
  };

  const openEdit = (p: Promotion) => {
    setEditing(p);
    setFormData({
      code: p.code, name: p.name, type: p.type, value: String(p.value),
      minOrderValue: p.minOrderValue ? String(p.minOrderValue) : '',
      maxDiscount: p.maxDiscount ? String(p.maxDiscount) : '',
      startsAt: p.startsAt.split('T')[0], endsAt: p.endsAt ? p.endsAt.split('T')[0] : '',
      usageLimit: p.usageLimit ? String(p.usageLimit) : '',
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = editing ? `/api/admin/promotions/${editing.id}` : '/api/admin/promotions';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          value: parseFloat(formData.value) || 0,
          minOrderValue: formData.minOrderValue ? parseFloat(formData.minOrderValue) : null,
          maxDiscount: formData.maxDiscount ? parseFloat(formData.maxDiscount) : null,
          usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
          endsAt: formData.endsAt || null,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || 'Failed to save');
        return;
      }
      toast.success(editing ? 'Promotion updated' : 'Promotion created');
      setIsDialogOpen(false);
      fetchPromos();
    } catch {
      toast.error('Failed to save promotion');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (p: Promotion) => {
    if (!confirm(`Delete promo "${p.code}"?`)) return;
    try {
      const res = await fetch(`/api/admin/promotions/${p.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success('Promotion deleted');
      fetchPromos();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const toggleActive = async (p: Promotion) => {
    try {
      const res = await fetch(`/api/admin/promotions/${p.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !p.active }),
      });
      if (!res.ok) throw new Error();
      toast.success('Updated');
      fetchPromos();
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{getT(locale, 'admin.promotions')}</h2>
          <p className="text-sm text-muted-foreground">{promos.length} promotions</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="true">Active</SelectItem>
              <SelectItem value="false">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" />{getT(locale, 'admin.addNew')}</Button>
        </div>
      </div>

      <div className="rounded-md border bg-card">
        {isLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Valid</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {promos.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono font-medium">{p.code}</TableCell>
                  <TableCell>{p.type}</TableCell>
                  <TableCell>{p.type === 'PERCENTAGE' ? `${p.value}%` : `$${p.value}`}</TableCell>
                  <TableCell>{new Date(p.startsAt).toLocaleDateString()} → {p.endsAt ? new Date(p.endsAt).toLocaleDateString() : '∞'}</TableCell>
                  <TableCell>
                    <Badge variant={p.active ? 'default' : 'secondary'}>{p.active ? 'Active' : 'Inactive'}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => toggleActive(p)} title="Toggle">
                      <span className={`h-2 w-2 rounded-full ${p.active ? 'bg-green-500' : 'bg-gray-400'}`} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(p)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {promos.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No promotions found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Promotion' : 'New Promotion'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Code</label>
                <Input value={formData.code} onChange={(e) => setFormData(f => ({ ...f, code: e.target.value }))} placeholder="SAVE20" required />
              </div>
              <div>
                <label className="text-sm font-medium">Name</label>
                <Input value={formData.name} onChange={(e) => setFormData(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Type</label>
                <Select value={formData.type} onValueChange={(v) => setFormData(f => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{typeOptions.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Value</label>
                <Input type="number" min="0" value={formData.value} onChange={(e) => setFormData(f => ({ ...f, value: e.target.value }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Min Order Value ($)</label>
                <Input type="number" min="0" value={formData.minOrderValue} onChange={(e) => setFormData(f => ({ ...f, minOrderValue: e.target.value }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Usage Limit</label>
                <Input type="number" min="0" value={formData.usageLimit} onChange={(e) => setFormData(f => ({ ...f, usageLimit: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Starts At</label>
                <Input type="date" value={formData.startsAt} onChange={(e) => setFormData(f => ({ ...f, startsAt: e.target.value }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Ends At</label>
                <Input type="date" value={formData.endsAt} onChange={(e) => setFormData(f => ({ ...f, endsAt: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}