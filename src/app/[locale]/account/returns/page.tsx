'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { ReturnStatusBadge } from '../components';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { RotateCcw, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface ReturnRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  reason: string;
  status: string;
  refundAmount: number;
  items: any;
  createdAt: string;
}

const REASONS = ['Damaged', 'Not as described', 'Wrong item', 'Changed my mind', 'Other'];

export default function ReturnsPage() {
  const { locale } = useStore();
  const params = useSearchParams();
  const preselectedOrder = params.get('orderId') || '';
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [form, setForm] = useState({ orderId: preselectedOrder, reason: '', items: '', note: '' });
  const [saving, setSaving] = useState(false);

  const fetchReturns = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/account/returns');
      const data = await res.json();
      setReturns(data.returns || []);
    } catch {
      toast.error('Failed to load returns');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchReturns(); }, [fetchReturns]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Parse items as JSON if provided; else empty (admin can specify on approval).
      let items: any = [];
      if (form.items.trim()) {
        try { items = JSON.parse(form.items); } catch { items = []; }
      }
      const res = await fetch('/api/account/returns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: form.orderId, reason: form.reason, items }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success('Return requested');
      setDialog(false);
      setForm({ orderId: '', reason: '', items: '', note: '' });
      fetchReturns();
    } catch (e: any) {
      toast.error(e.message || 'Failed to request return');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.returns')}</h1>
          <p className="text-sm text-muted-foreground">{returns.length} return requests</p>
        </div>
        <Button onClick={() => setDialog(true)}><Plus className="mr-2 h-4 w-4" />Request return</Button>
      </div>

      <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
        You can request a return within 30 days of delivery. Refunds are processed once we receive the item.
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      ) : returns.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <RotateCcw className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No return requests yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {returns.map((r) => (
            <div key={r.id} className="rounded-xl border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">Order {r.orderNumber}</p>
                    <ReturnStatusBadge status={r.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">Reason: {r.reason}</p>
                  <p className="text-sm">Refund: {r.refundAmount}</p>
                  <p className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a Return</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="orderId">Order ID / Number</Label>
              <Input id="orderId" value={form.orderId} onChange={(e) => setForm(f => ({ ...f, orderId: e.target.value }))} required placeholder="Order number" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <select
                id="reason"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.reason}
                onChange={(e) => setForm(f => ({ ...f, reason: e.target.value }))}
                required
              >
                <option value="">Select a reason</option>
                {REASONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="items">Items (JSON, optional)</Label>
              <Textarea id="items" rows={2} value={form.items} onChange={(e) => setForm(f => ({ ...f, items: e.target.value }))} placeholder='[{"orderItemId":"...","quantity":1}]' />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Submitting…' : 'Submit request'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}