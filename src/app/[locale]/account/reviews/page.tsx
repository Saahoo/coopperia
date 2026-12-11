'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { useLocale } from '@/lib/use-locale';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Star, Pencil, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface Review {
  id: string;
  productId: string;
  orderId: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  images: string[];
  isPublished: boolean;
  createdAt: string;
  product: { id: string; name: string; slug: string; images: string[] } | null;
}

const STAR = [1, 2, 3, 4, 5];

export default function ReviewsPage() {
  const locale = useLocale();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Review | null>(null);
  const [form, setForm] = useState({ productId: '', orderId: '', rating: '5', title: '', body: '' });
  const [saving, setSaving] = useState(false);

  const fetchReviews = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/account/reviews');
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch {
      toast.error(getT(locale, 'account.reviewsPage.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  const openNew = () => {
    setEditing(null);
    setForm({ productId: '', orderId: '', rating: '5', title: '', body: '' });
    setDialog(true);
  };

  const openEdit = (r: Review) => {
    setEditing(r);
    setForm({
      productId: r.productId, orderId: r.orderId || '', rating: String(r.rating),
      title: r.title || '', body: r.body || '',
    });
    setDialog(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/account/reviews/${editing.id}` : '/api/account/reviews';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, rating: parseInt(form.rating), productId: editing ? editing.productId : form.productId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success(editing ? getT(locale, 'account.reviewsPage.updated') : getT(locale, 'account.reviewsPage.submitted'));
      setDialog(false);
      fetchReviews();
    } catch (e: any) {
      toast.error(e.message || getT(locale, 'account.reviewsPage.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm(getT(locale, 'account.reviewsPage.deleteConfirm'))) return;
    try {
      const res = await fetch(`/api/account/reviews/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success(getT(locale, 'account.reviewsPage.deleted'));
      fetchReviews();
    } catch {
      toast.error(getT(locale, 'account.reviewsPage.deleteError'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.reviews')}</h1>
          <p className="text-sm text-muted-foreground">
          {reviews.length} {getT(locale, 'account.reviewsPage.count')}
        </p>
      </div>
      <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" />{getT(locale, 'account.reviewsPage.writeReview')}</Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <p className="text-sm text-muted-foreground">{getT(locale, 'account.reviewsPage.empty')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{r.product?.name || getT(locale, 'account.reviewsPage.product')}</p>
                  <div className="flex items-center gap-1">
                    {STAR.map(s => (
                      <Star key={s} className={`h-4 w-4 ${s <= r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted'}`} />
                    ))}
                    {!r.isPublished && <Badge variant="secondary" className="ml-2">{getT(locale, 'account.reviewsPage.pending')}</Badge>}
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(r)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => remove(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
              {r.title && <p className="mt-2 text-sm font-medium">{r.title}</p>}
              {r.body && <p className="mt-1 text-sm text-muted-foreground whitespace-pre-line">{r.body}</p>}
              <p className="mt-2 text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString(locale)}</p>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? getT(locale, 'account.reviewsPage.editTitle') : getT(locale, 'account.reviewsPage.newTitle')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!editing && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="productId">{getT(locale, 'account.reviewsPage.productId')}</Label>
                  <Input id="productId" value={form.productId} onChange={(e) => setForm(f => ({ ...f, productId: e.target.value }))} required placeholder={getT(locale, 'account.reviewsPage.productPlaceholder')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="orderId">{getT(locale, 'account.reviewsPage.orderIdLabel')}</Label>
                  <Input id="orderId" value={form.orderId} onChange={(e) => setForm(f => ({ ...f, orderId: e.target.value }))} />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="rating">{getT(locale, 'account.reviewsPage.rating')}</Label>
              <Select value={form.rating} onValueChange={(v) => setForm(f => ({ ...f, rating: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STAR.map(s => <SelectItem key={s} value={String(s)}>{'★'.repeat(s)} ({s})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">{getT(locale, 'account.reviewsPage.title')}</Label>
              <Input id="title" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="body">{getT(locale, 'account.reviewsPage.yourReview')}</Label>
              <Textarea id="body" rows={4} value={form.body} onChange={(e) => setForm(f => ({ ...f, body: e.target.value }))} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialog(false)}>{getT(locale, 'account.reviewsPage.cancel')}</Button>
              <Button type="submit" disabled={saving}>{saving ? getT(locale, 'account.reviewsPage.saving') : getT(locale, 'account.reviewsPage.submit')}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}