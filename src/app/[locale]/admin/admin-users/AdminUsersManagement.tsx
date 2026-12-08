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
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Plus, Edit, Trash2, Loader2, Shield, KeyRound, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  twoFactorEnabled: boolean;
  emailVerified: Date | null;
  createdAt: string;
  _count?: { auditLogs: number };
}

const roleOptions = ['USER', 'ADMIN'];

export function AdminUsersManagement() {
  const { locale } = useStore();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ email: '', name: '', password: '', role: 'ADMIN', twoFactorEnabled: false });

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/admin/admin-users');
      const data = await res.json();
      setUsers(data.users || []);
    } catch {
      toast.error('Failed to load admin users');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const openNew = () => {
    setEditing(null);
    setFormData({ email: '', name: '', password: '', role: 'ADMIN', twoFactorEnabled: false });
    setIsDialogOpen(true);
  };

  const openEdit = (u: AdminUser) => {
    setEditing(u);
    setFormData({ email: u.email, name: u.name || '', password: '', role: u.role, twoFactorEnabled: u.twoFactorEnabled });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const url = editing ? `/api/admin/admin-users/${editing.id}` : '/api/admin/admin-users';
      const res = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          ...(editing ? {} : { password: formData.password }),
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || 'Failed to save');
        return;
      }
      toast.success(editing ? 'User updated' : 'Admin user created');
      setIsDialogOpen(false);
      fetchUsers();
    } catch {
      toast.error('Failed to save user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (u: AdminUser) => {
    if (!confirm(`Delete admin user ${u.email}?`)) return;
    try {
      const res = await fetch(`/api/admin/admin-users/${u.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || 'Failed to delete');
        return;
      }
      toast.success('User deleted');
      fetchUsers();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const toggle2FA = async (u: AdminUser) => {
    try {
      const res = await fetch(`/api/admin/admin-users/${u.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ twoFactorEnabled: !u.twoFactorEnabled }),
      });
      if (!res.ok) throw new Error();
      toast.success('2FA updated');
      fetchUsers();
    } catch {
      toast.error('Failed to update 2FA');
    }
  };

  const resendUser = async (u: AdminUser) => {
    try {
      const res = await fetch('/api/account/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: u.email, locale }),
      });
      const data = await res.json();
      if (res.ok) toast.success('Verification email resent');
      else if (res.status === 429) toast.error('Too many resends — please wait a moment');
      else toast.error('Failed to resend');
    } catch {
      toast.error('Failed to resend');
    }
  };

  const activateUser = async (u: AdminUser) => {
    try {
      const res = await fetch(`/api/admin/admin-users/${u.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailVerified: true }),
      });
      if (!res.ok) throw new Error();
      toast.success('Account verified');
      fetchUsers();
    } catch {
      toast.error('Failed to verify account');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{getT(locale, 'admin.adminUsers')}</h2>
          <p className="text-sm text-muted-foreground">{users.length} staff accounts</p>
        </div>
        <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" />Add Admin User</Button>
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
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>2FA</TableHead>
                <TableHead>Audit Entries</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.email}</TableCell>
                  <TableCell>{u.name || '—'}</TableCell>
                  <TableCell>
                    <Badge variant={u.role === 'ADMIN' ? 'default' : 'secondary'}>
                      <Shield className="mr-1 h-3 w-3" />{u.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {u.emailVerified ? (
                      <Badge variant="secondary"><CheckCircle2 className="mr-1 h-3 w-3 text-green-600" />Verified</Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-amber-100 text-amber-800"><Clock className="mr-1 h-3 w-3" />Pending verification</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => toggle2FA(u)}>
                      <KeyRound className={`h-4 w-4 ${u.twoFactorEnabled ? 'text-green-600' : 'text-muted-foreground'}`} />
                      <span className="ml-1">{u.twoFactorEnabled ? 'On' : 'Off'}</span>
                    </Button>
                  </TableCell>
                  <TableCell>{u._count?.auditLogs ?? 0}</TableCell>
                  <TableCell className="text-right">
                    {!u.emailVerified && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => resendUser(u)}>Resend</Button>
                        <Button variant="ghost" size="sm" onClick={() => activateUser(u)}>Activate</Button>
                      </>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => openEdit(u)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(u)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {users.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No admin users</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Admin User' : 'New Admin User'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Email</label>
              <Input type="email" value={formData.email} onChange={(e) => setFormData(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <div>
              <label className="text-sm font-medium">Name</label>
              <Input value={formData.name} onChange={(e) => setFormData(f => ({ ...f, name: e.target.value }))} />
            </div>
            {!editing && (
              <div>
                <label className="text-sm font-medium">Password</label>
                <Input type="password" value={formData.password} onChange={(e) => setFormData(f => ({ ...f, password: e.target.value }))} required minLength={8} />
              </div>
            )}
            {editing && formData.password && (
              <div>
                <label className="text-sm font-medium">New Password (optional)</label>
                <Input type="password" value={formData.password} onChange={(e) => setFormData(f => ({ ...f, password: e.target.value }))} minLength={8} />
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Role</label>
                <Select value={formData.role} onValueChange={(v) => setFormData(f => ({ ...f, role: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{roleOptions.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              {!editing && (
                <div>
                  <label className="text-sm font-medium">Enable 2FA</label>
                  <Select value={formData.twoFactorEnabled ? 'true' : 'false'} onValueChange={(v) => setFormData(f => ({ ...f, twoFactorEnabled: v === 'true' }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Yes</SelectItem>
                      <SelectItem value="false">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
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