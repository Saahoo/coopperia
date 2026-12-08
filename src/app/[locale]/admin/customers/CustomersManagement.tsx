'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Plus, Edit, Trash2, Search, Eye, Download } from 'lucide-react';
import { toast } from 'sonner';

interface Customer {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: string;
  createdAt: string;
  _count?: { orders: number };
  _sum?: { orders: { total: number | null }[] };
}

export function CustomersManagement() {
  const { locale } = useStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailCustomer, setDetailCustomer] = useState<any>(null);

  const fetchCustomers = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: '20', includeOrders: 'true' });
      if (search) params.set('search', search);
      const res = await fetch(`/api/admin/customers?${params.toString()}`);
      const data = await res.json();
      setCustomers(data.customers || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const openDetail = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/customers/${id}`);
      const data = await res.json();
      setDetailCustomer(data.customer);
      setIsDetailOpen(true);
    } catch {
      toast.error('Failed to load customer');
    }
  };

  const updateRole = async (id: string, role: string) => {
    try {
      const res = await fetch(`/api/admin/customers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success('Customer updated');
      fetchCustomers();
    } catch {
      toast.error('Failed to update customer');
    }
  };

  const deleteCustomer = async (id: string) => {
    if (!confirm('Delete this customer?')) return;
    try {
      const res = await fetch(`/api/admin/customers/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || 'Failed to delete');
        return;
      }
      toast.success('Customer deleted');
      fetchCustomers();
    } catch {
      toast.error('Failed to delete customer');
    }
  };

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Role', 'Orders', 'Joined'];
    const rows = customers.map((c) => [c.name || '', c.email, c.role, c._count?.orders ?? 0, c.createdAt]);
    const csv = [headers, ...rows].map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{getT(locale, 'admin.customers')}</h2>
          <p className="text-sm text-muted-foreground">{customers.length} customers</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCSV}><Download className="mr-2 h-4 w-4" />CSV</Button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder={getT(locale, 'admin.search')} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9 w-64" />
          </div>
          <Button onClick={() => toast.info('Use the API to create customers, or add them via the sign-up flow.')}><Plus className="mr-2 h-4 w-4" />New</Button>
        </div>
      </div>

      <div className="rounded-md border bg-card">
        {isLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">{getT(locale, 'admin.noResults')}</TableCell></TableRow>
              )}
              {customers.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.name || '—'}</TableCell>
                  <TableCell className="text-sm">{c.email}</TableCell>
                  <TableCell>
                    <Badge variant={c.role === 'ADMIN' ? 'default' : 'secondary'}>{c.role}</Badge>
                  </TableCell>
                  <TableCell>{c._count?.orders ?? 0}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openDetail(c.id)}><Eye className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => updateRole(c.id, c.role === 'ADMIN' ? 'USER' : 'ADMIN')}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteCustomer(c.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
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

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{detailCustomer?.name || 'Customer'}</DialogTitle>
          </DialogHeader>
          {detailCustomer && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Email:</span> {detailCustomer.email}</div>
                <div><span className="text-muted-foreground">Role:</span> {detailCustomer.role}</div>
                <div><span className="text-muted-foreground">Joined:</span> {new Date(detailCustomer.createdAt).toLocaleDateString()}</div>
              </div>
              {detailCustomer.addresses && detailCustomer.addresses.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Addresses</label>
                  <div className="space-y-1 text-sm">
                    {detailCustomer.addresses.map((a: any) => (
                      <div key={a.id} className="border-b pb-1">
                        {a.name}, {a.street}, {a.city}, {a.postalCode}, {a.country}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {detailCustomer.orders && detailCustomer.orders.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Orders</label>
                  <div className="space-y-1">
                    {detailCustomer.orders.map((o: any) => (
                      <div key={o.id} className="flex justify-between text-sm border-b pb-1">
                        <span>{o.orderNumber} — {o.status}</span>
                        <span>${Number(o.total).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {detailCustomer.subscriptions && detailCustomer.subscriptions.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subscriptions</label>
                  <div className="space-y-1 text-sm">
                    {detailCustomer.subscriptions.map((s: any) => (
                      <div key={s.id} className="border-b pb-1">{s.plan} — {s.status}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}