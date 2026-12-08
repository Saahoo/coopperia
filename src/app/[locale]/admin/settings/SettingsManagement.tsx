'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Save, RotateCcw, Shield, Globe, CreditCard, Mail } from 'lucide-react';
import { toast } from 'sonner';

interface Settings {
  id: string;
  siteName: string;
  siteDescription: string | null;
  contactEmail: string;
  contactPhone: string | null;
  address: string | null;
  freeShippingThreshold: number;
  discountThreshold: number;
  discountRate: number;
  currency: string;
  maintenanceMode: boolean;
  defaultLanguage: string;
}

export function SettingsManagement() {
  const { locale } = useStore();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      setSettings(data.settings);
    } catch {
      toast.error('Failed to load settings');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const update = (field: keyof Settings, value: unknown) => {
    setSettings((prev) => prev ? { ...prev, [field]: value } : prev);
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error('Failed');
      toast.success(getT(locale, 'admin.settingsSaved'));
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !settings) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{getT(locale, 'admin.settingsTitle')}</h2>
          <p className="text-sm text-muted-foreground">Manage your store configuration</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="mr-2 h-4 w-4" />{isSaving ? 'Saving...' : getT(locale, 'admin.saveSettings')}
        </Button>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="languages">Language & Currency</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" />General</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Site Name</label>
                <Input value={settings.siteName} onChange={(e) => update('siteName', e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Contact Email</label>
                <Input type="email" value={settings.contactEmail} onChange={(e) => update('contactEmail', e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Contact Phone</label>
                <Input value={settings.contactPhone || ''} onChange={(e) => update('contactPhone', e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Address</label>
                <Input value={settings.address || ''} onChange={(e) => update('address', e.target.value)} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <label className="text-sm font-medium">Site Description</label>
                <Textarea value={settings.siteDescription || ''} onChange={(e) => update('siteDescription', e.target.value)} rows={3} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="languages" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" />Language & Currency</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Default Language</label>
                <select
                  value={settings.defaultLanguage}
                  onChange={(e) => update('defaultLanguage', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="en">English</option>
                  <option value="tr">Turkish</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Currency</label>
                <Input value={settings.currency} onChange={(e) => update('currency', e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Free Shipping Threshold ({settings.currency})</label>
                <Input type="number" value={settings.freeShippingThreshold} onChange={(e) => update('freeShippingThreshold', parseFloat(e.target.value))} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Discount Threshold</label>
                <Input type="number" value={settings.discountThreshold} onChange={(e) => update('discountThreshold', parseFloat(e.target.value))} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Discount Rate (0-1)</label>
                <Input type="number" step="0.01" value={settings.discountRate} onChange={(e) => update('discountRate', parseFloat(e.target.value))} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" />Payment Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Configure payment gateways (iyzico, PayTR, Stripe, PayPal). API keys are managed in environment variables.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Stripe Secret Key</label>
                  <Input type="password" placeholder="sk_..." />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">PayPal Client ID</label>
                  <Input placeholder="Client ID" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">iyzico API Key</label>
                <Input type="password" placeholder="API Key" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Mail className="h-5 w-5" />Email Notifications</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {['order', 'shipping', 'refund', 'marketing'].map((type) => (
                <label key={type} className="flex items-center justify-between rounded-lg border p-3">
                  <span className="text-sm capitalize">{type} notifications</span>
                  <input type="checkbox" defaultChecked className="h-4 w-4" />
                </label>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4 mt-4">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" />Security</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <label className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">Maintenance Mode</span>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => update('maintenanceMode', e.target.checked)}
                  className="h-4 w-4"
                />
              </label>
              <label className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">2FA Required for Admins</span>
                <input type="checkbox" defaultChecked className="h-4 w-4" />
              </label>
              <div className="space-y-2">
                <label className="text-sm font-medium">Session Timeout (minutes)</label>
                <Input type="number" defaultValue={60} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}