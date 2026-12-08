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
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Plus, Edit, Trash2, Search, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Post {
  id: string;
  titleEn: string;
  titleTr: string;
  slugEn: string;
  slugTr: string;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  author?: { name: string | null; email: string } | null;
}

const statusOptions = ['DRAFT', 'PUBLISHED', 'SCHEDULED', 'ARCHIVED'];

export function PostsManagement() {
  const { locale } = useStore();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    titleEn: '', titleTr: '', slugEn: '', slugTr: '', excerptEn: '', excerptTr: '',
    bodyEn: '', bodyTr: '', status: 'DRAFT', featuredImage: '',
  });

  const fetchPosts = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/posts?${params.toString()}`);
      const data = await res.json();
      setPosts(data.posts || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error('Failed to load posts');
    } finally {
      setIsLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const openNew = () => {
    setEditing(null);
    setFormData({
      titleEn: '', titleTr: '', slugEn: '', slugTr: '', excerptEn: '', excerptTr: '',
      bodyEn: '', bodyTr: '', status: 'DRAFT', featuredImage: '',
    });
    setIsDialogOpen(true);
  };

  const openEdit = (p: Post) => {
    setEditing(p);
    setFormData({
      titleEn: p.titleEn, titleTr: p.titleTr, slugEn: p.slugEn, slugTr: p.slugTr,
      excerptEn: '', excerptTr: '', bodyEn: '', bodyTr: '', status: p.status, featuredImage: '',
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = editing ? `/api/admin/posts/${editing.id}` : '/api/admin/posts';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || 'Failed to save post');
        return;
      }
      toast.success(editing ? 'Post updated' : 'Post created');
      setIsDialogOpen(false);
      fetchPosts();
    } catch {
      toast.error('Failed to save post');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (p: Post) => {
    if (!confirm(`Delete post "${p.titleEn}"?`)) return;
    try {
      const res = await fetch(`/api/admin/posts/${p.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      toast.success('Post deleted');
      fetchPosts();
    } catch {
      toast.error('Failed to delete post');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{getT(locale, 'admin.posts')}</h2>
          <p className="text-sm text-muted-foreground">{posts.length} posts</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder={getT(locale, 'admin.search')} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9 w-64" />
          </div>
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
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
                <TableHead>Title (EN)</TableHead>
                <TableHead>Title (TR)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">{getT(locale, 'admin.noResults')}</TableCell></TableRow>
              )}
              {posts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.titleEn}</TableCell>
                  <TableCell className="text-muted-foreground">{p.titleTr}</TableCell>
                  <TableCell><Badge variant={p.status === 'PUBLISHED' ? 'default' : 'secondary'}>{p.status}</Badge></TableCell>
                  <TableCell className="text-sm">{p.author?.name || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(p)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">Page {page} of {totalPages}</div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? getT(locale, 'admin.edit') : getT(locale, 'admin.addNew')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">{getT(locale, 'admin.titleEn')}</label>
                <Input value={formData.titleEn} onChange={(e) => setFormData({ ...formData, titleEn: e.target.value, slugEn: e.target.value.toLowerCase().replace(/\s+/g, '-') })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{getT(locale, 'admin.titleTr')}</label>
                <Input value={formData.titleTr} onChange={(e) => setFormData({ ...formData, titleTr: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">{getT(locale, 'admin.slugEn')}</label>
                <Input value={formData.slugEn} onChange={(e) => setFormData({ ...formData, slugEn: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{getT(locale, 'admin.slugTr')}</label>
                <Input value={formData.slugTr} onChange={(e) => setFormData({ ...formData, slugTr: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">{getT(locale, 'admin.excerptEn')}</label>
                <Textarea value={formData.excerptEn} onChange={(e) => setFormData({ ...formData, excerptEn: e.target.value })} rows={2} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{getT(locale, 'admin.excerptTr')}</label>
                <Textarea value={formData.excerptTr} onChange={(e) => setFormData({ ...formData, excerptTr: e.target.value })} rows={2} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{getT(locale, 'admin.bodyEn')}</label>
              <Textarea value={formData.bodyEn} onChange={(e) => setFormData({ ...formData, bodyEn: e.target.value })} rows={6} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">{getT(locale, 'admin.bodyTr')}</label>
              <Textarea value={formData.bodyTr} onChange={(e) => setFormData({ ...formData, bodyTr: e.target.value })} rows={6} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">{getT(locale, 'admin.featuredImage')} URL</label>
                <Input value={formData.featuredImage} onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{getT(locale, 'admin.postStatus')}</label>
                <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>{getT(locale, 'admin.cancel')}</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {getT(locale, 'admin.save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}