'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { useSupabaseAuth } from '@/lib/supabase/provider';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, KeyRound, AlertCircle } from 'lucide-react';

function ResetPasswordForm() {
  const { locale } = useStore();
  const router = useRouter();
  const { client } = useSupabaseAuth();
  const [hasSession, setHasSession] = useState(false);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(async () => {
      const result = await client?.auth.getUser();
      if (active) { setHasSession(!!result?.data.user); setChecking(false); }
    }).catch(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [client]);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError(getT(locale, 'auth.passwordsDontMatch'));
      return;
    }
    if (password.length < 8) {
      setError(getT(locale, 'auth.weakPassword'));
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/account/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Reset failed');
      else {
        setDone(true);
        setTimeout(() => router.push(`/${locale}/account/login`), 2000);
      }
    } catch {
      setError('Reset failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <KeyRound className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="font-playfair text-2xl">{getT(locale, 'auth.newPassword')}</CardTitle>
        <CardDescription>{getT(locale, 'auth.resetPasswordDesc')}</CardDescription>
      </CardHeader>
      <CardContent>
        {checking ? <Loader2 className="animate-spin" /> : !hasSession ? (
          <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {getT(locale, 'auth.invalidToken')}
          </div>
        ) : done ? (
          <div className="text-center text-sm text-muted-foreground">
            {getT(locale, 'auth.passwordUpdated')}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />{error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="password">{getT(locale, 'auth.newPassword')}</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">{getT(locale, 'auth.confirmPassword')}</Label>
              <Input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} autoComplete="new-password" />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {getT(locale, 'auth.resetPassword')}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4 py-12">
      <Suspense fallback={<div className="text-sm text-muted-foreground">…</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}