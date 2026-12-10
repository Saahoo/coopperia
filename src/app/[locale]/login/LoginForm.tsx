'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lock, Shield, Loader2, AlertCircle } from 'lucide-react';
import { useSupabaseAuth } from '@/lib/supabase/provider';
import { toast } from 'sonner';

export function LoginForm() {
  const { locale } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || `/${locale}/admin`;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const { client } = useSupabaseAuth();

  // /login is the admin entry point, but if a member lands here still send
  // them to their own account instead of bouncing through /admin.
  const goAfterLogin = async (fallback: string) => {
    try {
      const res = await fetch('/api/account/me', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data?.user?.role !== 'ADMIN') {
          router.push(`/${locale}/account`);
          router.refresh();
          return;
        }
      }
    } catch {
      // Fall through to the intended destination.
    }
    router.push(fallback);
    router.refresh();
  };

  useEffect(() => {
    // Check if 2FA is enabled for this user (via a lightweight probe)
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (step === 'credentials') {
        const { error: authError } = await client.auth.signInWithPassword({ email, password });
        if (authError) {
          setError(getT(locale, 'admin.invalidCredentials'));
          return;
        }

        // Check if 2FA is required
        const checkRes = await fetch('/api/admin/2fa-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const checkData = await checkRes.json();

        if (checkData.required) {
          setTwoFactorEnabled(true);
          setStep('2fa');
          return;
        }

        void goAfterLogin(callbackUrl);
      } else {
        const res = await fetch('/api/admin/2fa-verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, code }),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Invalid code');
          return;
        }

        void goAfterLogin(callbackUrl);
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          {step === 'credentials' ? <Lock className="h-6 w-6 text-primary" /> : <Shield className="h-6 w-6 text-primary" />}
        </div>
        <CardTitle className="font-playfair text-2xl">
          {getT(locale, 'admin.adminPanel')}
        </CardTitle>
        <CardDescription>
          {step === 'credentials'
            ? getT(locale, 'admin.signIn')
            : getT(locale, 'admin.twoFactor')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 'credentials' ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="email">{getT(locale, 'admin.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@coopperia.art"
                  required
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{getT(locale, 'admin.password')}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <div className="flex items-center justify-between text-sm">
                <a href="#" className="text-primary hover:underline">{getT(locale, 'admin.forgotPassword')}</a>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="code">{getT(locale, 'admin.verificationCode')}</Label>
              <Input
                id="code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="text-center text-2xl tracking-[0.5em]"
                required
                autoFocus
              />
              <p className="text-xs text-muted-foreground text-center">
                {getT(locale, 'admin.backupCodes')}
              </p>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {step === 'credentials' ? getT(locale, 'admin.signIn') : getT(locale, 'admin.verify')}
          </Button>

          {step === '2fa' && (
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => { setStep('credentials'); setCode(''); setError(''); }}
            >
              ← {getT(locale, 'admin.back')}
            </Button>
          )}
        </form>
      </CardContent>
    </Card>
  );
}