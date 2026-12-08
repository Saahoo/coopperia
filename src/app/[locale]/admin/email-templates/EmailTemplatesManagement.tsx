'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Edit, Save, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

interface Template {
  id: string;
  name: string;
  description: string;
  subject: string;
  body: string;
}

const DEFAULT_TEMPLATES: Template[] = [
  {
    id: 'order-confirmation',
    name: 'Order Confirmation',
    description: 'Sent when an order is placed',
    subject: 'Your order has been confirmed',
    body: 'Thank you for your order. We will contact you shortly.',
  },
  {
    id: 'order-shipped',
    name: 'Order Shipped',
    description: 'Sent when an order ships',
    subject: 'Your order has been shipped',
    body: 'Your order is on its way. You can track it with the provided tracking number.',
  },
  {
    id: 'order-delivered',
    name: 'Order Delivered',
    description: 'Sent when an order is delivered',
    subject: 'Your order has been delivered',
    body: 'Your order has been delivered. Enjoy your purchase!',
  },
  {
    id: 'order-cancelled',
    name: 'Order Cancelled',
    description: 'Sent when an order is cancelled',
    subject: 'Your order has been cancelled',
    body: 'Your order has been cancelled. If you paid, a refund will be processed.',
  },
];

export function EmailTemplatesManagement() {
  const { locale } = useStore();
  const [templates, setTemplates] = useState<Template[]>(DEFAULT_TEMPLATES);
  const [editing, setEditing] = useState<Template | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const fetchTemplates = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/email-templates');
      const data = await res.json();
      if (data.templates && Object.keys(data.templates).length > 0) {
        const loaded = DEFAULT_TEMPLATES.map((d) => ({
          ...d,
          ...(data.templates[d.id] ? { subject: (() => { try { return JSON.parse(data.templates[d.id]).subject || d.subject; } catch { return d.subject; } })(), body: (() => { try { return JSON.parse(data.templates[d.id]).body || d.body; } catch { return d.body; } })() } : {}),
        }));
        setTemplates(loaded);
      }
    } catch { /* use defaults */ }
  }, []);

  useEffect(() => { fetchTemplates(); }, [fetchTemplates]);

  const openEdit = (t: Template) => {
    setEditing(t);
    setIsDirty(false);
    setIsDialogOpen(true);
  };

  const saveTemplate = async () => {
    if (!editing) return;
    try {
      const res = await fetch('/api/admin/email-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editing, action: 'update' }),
      });
      if (!res.ok) throw new Error();
      setIsDirty(false);
      toast.success('Template saved');
      setIsDialogOpen(false);
    } catch {
      toast.error('Failed to save template');
    }
  };

  const resetTemplate = () => {
    if (!editing) return;
    const def = DEFAULT_TEMPLATES.find(d => d.id === editing.id);
    if (def) { setEditing({ ...editing, subject: def.subject, body: def.body }); setIsDirty(true); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{getT(locale, 'admin.emailTemplates')}</h2>
          <p className="text-sm text-muted-foreground">Manage email notification templates</p>
        </div>
        <Badge variant="secondary">{templates.length} templates</Badge>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {templates.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.name}</TableCell>
                <TableCell className="text-muted-foreground">{t.description}</TableCell>
                <TableCell className="max-w-xs truncate">{t.subject}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(t)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing?.name}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Subject</label>
                <Input value={editing.subject} onChange={(e) => { setEditing({ ...editing, subject: e.target.value }); setIsDirty(true); }} />
              </div>
              <div>
                <label className="text-sm font-medium">Body</label>
                <Textarea
                  value={editing.body}
                  onChange={(e) => { setEditing({ ...editing, body: e.target.value }); setIsDirty(true); }}
                  rows={12}
                />
              </div>
              <p className="text-xs text-muted-foreground">Available variables: {`{{orderId}}`}, {`{{customerName}}`}, {`{{total}}`}, {`{{tracking}}`}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={resetTemplate}><RotateCcw className="mr-2 h-4 w-4" />Reset</Button>
            <Button onClick={saveTemplate} disabled={!isDirty}><Save className="mr-2 h-4 w-4" />Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}