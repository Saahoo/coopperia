'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale } from '@/lib/use-locale';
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
  const locale = useLocale();
  const params = useSearchParams();
  const preselectedOrder = params.get('orderId') || '';
  const issue = params.get('issue') || '';

  const [form, setForm] = useState({
    name: '', email: '', orderId: preselectedOrder, subject: issue ? getT(locale, 'account.supportPage.deliveryProblem') : '',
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
      toast.success(getT(locale, 'account.supportPage.success'));
      setForm({ name: '', email: '', orderId: '', subject: '', message: '' });
    } catch {
      toast.error(getT(locale, 'account.supportPage.error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.support')}</h1>
        <p className="text-sm text-muted-foreground">{getT(locale, 'account.supportPage.subtitle')}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><HelpCircle className="h-5 w-5 text-primary" />{getT(locale, 'account.supportPage.faqTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{getT(locale, 'account.supportPage.faqDesc')}</p>
            <Button variant="link" className="px-0 mt-2" asChild><Link href={`/${locale}/faq`}>{getT(locale, 'account.supportPage.faqCta')}</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Mail className="h-5 w-5 text-primary" />{getT(locale, 'account.supportPage.emailTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{getT(locale, 'account.supportPage.emailDesc')}</p>
            <p className="mt-2 text-sm font-medium">support@coopperia.art</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Phone className="h-5 w-5 text-primary" />{getT(locale, 'account.supportPage.phoneTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{getT(locale, 'account.supportPage.phoneDesc')}</p>
            <p className="mt-2 text-sm font-medium">+90 212 000 00 00</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Headphones className="h-5 w-5 text-primary" />{getT(locale, 'account.supportPage.formTitle')}</CardTitle>
          <CardDescription>{getT(locale, 'account.supportPage.formDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">{getT(locale, 'account.supportPage.name')}</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">{getT(locale, 'account.supportPage.email')}</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="orderId">{getT(locale, 'account.supportPage.orderNumber')}</Label>
                <Input id="orderId" value={form.orderId} onChange={(e) => setForm(f => ({ ...f, orderId: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">{getT(locale, 'account.supportPage.subject')}</Label>
                <Input id="subject" value={form.subject} onChange={(e) => setForm(f => ({ ...f, subject: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">{getT(locale, 'account.supportPage.message')}</Label>
              <Textarea id="message" rows={5} value={form.message} onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))} required />
            </div>
            <Button type="submit" disabled={saving}>
              <Send className="mr-2 h-4 w-4" />{saving ? getT(locale, 'account.supportPage.sending') : getT(locale, 'account.supportPage.send')}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}