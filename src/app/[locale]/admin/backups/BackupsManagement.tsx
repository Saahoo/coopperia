'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Plus, Database, Download, RotateCcw, RefreshCw, Loader2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface Backup {
  id: string;
  createdAt: string;
  adminName: string | null;
  details?: any;
}

const typeOptions = ['full', 'incremental', 'schema-only'];

export function BackupsManagement() {
  const { locale } = useStore();
  const [backups, setBackups] = useState<Backup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [backupType, setBackupType] = useState('full');

  const fetchBackups = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/admin/backups');
      const data = await res.json();
      setBackups(data.backups || []);
    } catch {
      toast.error('Failed to load backups');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchBackups(); }, [fetchBackups]);

  const createBackup = async () => {
    setIsCreating(true);
    try {
      const res = await fetch('/api/admin/backups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: backupType }),
      });
      if (!res.ok) throw new Error();
      toast.success('Backup created');
      setIsDialogOpen(false);
      fetchBackups();
    } catch {
      toast.error('Backup failed');
    } finally {
      setIsCreating(false);
    }
  };

  const downloadBackup = (id: string) => {
    // No stored file — generate a metadata manifest for manual archival
    const manifest = JSON.stringify({ backupId: id, createdAt: new Date().toISOString(), note: 'Restore from Supabase dashboard or external storage' }, null, 2);
    const blob = new Blob([manifest], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${id}-manifest.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Manifest downloaded');
  };

  const restoreBackup = async () => {
    if (!confirm('This is a guide only. To restore, use the Supabase dashboard or a restored dump. Continue?')) return;
    toast.info('Restore via Supabase dashboard or a dump file');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{getT(locale, 'admin.backups')}</h2>
          <p className="text-sm text-muted-foreground">Backup &amp; restore</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={fetchBackups} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />Create Backup
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-900 dark:border-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-200">
        <div className="flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Backup storage</p>
            <p>Backups are recorded in the audit log. Full snapshots require Supabase dashboard exports or external storage (S3).</p>
          </div>
        </div>
      </div>

      <div className="rounded-md border bg-card">
        {isLoading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3].map((i) => <SkeletonLine key={i} />)}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Backup ID</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>By</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {backups.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-mono">{b.id}</TableCell>
                  <TableCell>{b.details?.type || 'full'}</TableCell>
                  <TableCell>{new Date(b.createdAt).toLocaleString()}</TableCell>
                  <TableCell>{b.adminName || '—'}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => downloadBackup(b.id)} title="Manifest">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={restoreBackup} title="Restore">
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {backups.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No backups yet</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Backup</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-md border p-3 text-sm text-muted-foreground">
              <Database className="h-4 w-4" />
              A backup record will be created and logged.
            </div>
            <div>
              <label className="text-sm font-medium">Type</label>
              <Select value={backupType} onValueChange={setBackupType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {typeOptions.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={createBackup} disabled={isCreating}>
              {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SkeletonLine() {
  return <div className="h-12 w-full animate-pulse rounded bg-muted" />;
}