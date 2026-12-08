'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Send, Headphones, HelpCircle, Mail, Phone } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function SupportPage() {
  const { locale } = useStore();
  const params = useSearchParams();
  const preselectedOrder = params.get('orderId') || '';
  const issue = params.get('issue') || '';

  const [form, setForm] = useState({
    name: '', email: '', orderId: preselectedOrder, subject: issue ? 'Delivery problem' : '',
    message: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          orderNumber: form.orderId || undefined,
          message: `Subject: ${form.subject}\n\n${form.message}`,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Message sent. We will reply shortly.');
      setForm({ name: '', email: '', orderId: '', subject: '', message: '' });
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.support')}</h1>
        <p className="text-sm text-muted-foreground">How can we help?</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><HelpCircle className="h-5 w-5 text-primary" />FAQ</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Find answers to common questions about orders, shipping and returns.</p>
            <Button variant="link" className="px-0 mt-2" asChild><Link href="/faq">Visit help center</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Mail className="h-5 w-5 text-primary" />Email</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Reach us by email for non-urgent inquiries.</p>
            <p className="mt-2 text-sm font-medium">support@coopperia.art</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Phone className="h-5 w-5 text-primary" />Phone</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Call us during business hours.</p>
            <p className="mt-2 text-sm font-medium">+90 212 000 00 00</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Headphones className="h-5 w-5 text-primary" />Send us a message</CardTitle>
          <CardDescription>We usually reply within one business day.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Your name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="orderId">Order number (optional)</Label>
                <Input id="orderId" value={form.orderId} onChange={(e) => setForm(f => ({ ...f, orderId: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" value={form.subject} onChange={(e) => setForm(f => ({ ...f, subject: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" rows={5} value={form.message} onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))} required />
            </div>
            <Button type="submit" disabled={saving}>
              <Send className="mr-2 h-4 w-4" />{saving ? 'Sending…' : 'Send message'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}