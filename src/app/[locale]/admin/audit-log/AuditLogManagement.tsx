'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Search, Download, Trash2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface AuditEntry {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: any;
  adminName: string | null;
  ipAddress: string | null;
  createdAt: string;
}

const actionColors: Record<string, string> = {
  CREATE: 'bg-green-100 text-green-800',
  UPDATE: 'bg-blue-100 text-blue-800',
  DELETE: 'bg-red-100 text-red-800',
  LOGIN: 'bg-purple-100 text-purple-800',
  LOGOUT: 'bg-gray-100 text-gray-800',
  VIEW: 'bg-yellow-100 text-yellow-800',
  EXPORT: 'bg-indigo-100 text-indigo-800',
  IMPORT: 'bg-pink-100 text-pink-800',
};

export function AuditLogManagement() {
  const { locale } = useStore();
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [entityFilter, setEntityFilter] = useState('all');

  const fetchLogs = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: '50' });
      if (entityFilter !== 'all') params.set('entity', entityFilter);
      const res = await fetch(`/api/admin/audit-log?${params.toString()}`);
      const data = await res.json();
      setLogs(data.logs || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error('Failed to load audit logs');
    } finally {
      setIsLoading(false);
    }
  }, [page, entityFilter]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const exportCSV = () => {
    const headers = ['Time', 'Action', 'Entity', 'Entity ID', 'Admin', 'IP'];
    const rows = logs.map((l) => [l.createdAt, l.action, l.entity, l.entityId || '', l.adminName || '', l.ipAddress || '']);
    const csv = [headers, ...rows].map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteLog = async (id: string) => {
    if (!confirm('Delete this audit log entry?')) return;
    try {
      const res = await fetch(`/api/admin/audit-log/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      toast.success('Audit log entry deleted');
      fetchLogs();
    } catch {
      toast.error('Failed to delete audit log');
    }
  };

  const filtered = logs.filter(
    (l) =>
      !search ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.entity.toLowerCase().includes(search.toLowerCase()) ||
      (l.adminName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{getT(locale, 'admin.auditLogTitle')}</h2>
          <p className="text-sm text-muted-foreground">{logs.length} entries on this page</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportCSV}><Download className="mr-2 h-4 w-4" />CSV</Button>
          <Button variant="outline" onClick={fetchLogs}><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder={getT(locale, 'admin.search')} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 w-64" />
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {['all', 'Product', 'Order', 'Customer', 'Post', 'Category', 'Settings'].map((e) => (
          <Button
            key={e}
            variant={entityFilter === e ? 'default' : 'outline'}
            size="sm"
            onClick={() => { setEntityFilter(e); setPage(1); }}
          >
            {e === 'all' ? 'All' : e}
          </Button>
        ))}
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
                <TableHead>Time</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Admin</TableHead>
                <TableHead>IP</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">{getT(locale, 'admin.noAuditLogs')}</TableCell></TableRow>
              )}
              {filtered.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="text-sm text-muted-foreground">{new Date(l.createdAt).toLocaleString()}</TableCell>
                  <TableCell><Badge className={actionColors[l.action] || ''}>{l.action}</Badge></TableCell>
                  <TableCell>{l.entity}{l.entityId ? <span className="text-xs text-muted-foreground"> ({l.entityId.slice(0, 8)})</span> : ''}</TableCell>
                  <TableCell className="text-sm">{l.adminName || '—'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{l.ipAddress || '—'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => deleteLog(l.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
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
    </div>
  );
}