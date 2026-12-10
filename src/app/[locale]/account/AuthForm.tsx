'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSupabaseAuth } from '@/lib/supabase/provider';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertCircle, Gem, Mail, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { locale } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isLogin = mode === 'login';
  // return_to (protected page / checkout) wins; else callbackUrl; else homepage (NOT profile).
  const requestedCallback =
    searchParams.get('return_to') || searchParams.get('callbackUrl') || `/${locale}/`;

  const callbackUrl = requestedCallback.startsWith('/') && !requestedCallback.startsWith('//') && !requestedCallback.includes('\\') ? requestedCallback : `/${locale}/`;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const { refresh } = useSupabaseAuth();

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const resend = useCallback(async () => {
    setError('');
    try {
      const res = await fetch('/api/account/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail, locale }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(getT(locale, 'auth.resendSent'));
        setCooldown(60);
      } else if (res.status === 429) {
        setCooldown(data.retryAfterMs ? Math.ceil(data.retryAfterMs / 1000) : 60);
        setError(getT(locale, 'auth.resendCooldown'));
      } else {
        setError(getT(locale, 'auth.resendSent'));
      }
    } catch {
      setError(getT(locale, 'auth.genericError'));
    }
  }, [pendingEmail, locale]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNeedsVerification(false);

    if (!isLogin && password !== confirmPassword) {
      setError(getT(locale, 'auth.passwordsDontMatch'));
      return;
    }
    if (!isLogin && password.length < 8) {
      setError(getT(locale, 'auth.weakPassword'));
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        const res = await fetch('/api/account/signin', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (data.error === 'EMAIL_NOT_VERIFIED') { setPendingEmail(email); setNeedsVerification(true); }
          else setError(data.error || getT(locale, 'auth.invalidCredentials'));
          setIsLoading(false);
          return;
        }
        if (data.requiresMfa) {
          router.push(`/${locale}/login?mfa=1&callbackUrl=${encodeURIComponent(callbackUrl)}`);
          return;
        }
        await refresh();
        toast.success(getT(locale, 'auth.welcomeBack'));
        router.push(callbackUrl);
        router.refresh();
      } else {
        const res = await fetch('/api/account/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, confirmPassword, locale }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(
            data.error === 'rate_limited'
              ? 'Too many sign-up attempts. Please try again later.'
              : data.error === 'verification_email_failed'
                ? getT(locale, 'auth.verificationSendFailed')
                : data.error || getT(locale, 'auth.registerFailed')
          );
          setIsLoading(false);
          return;
        }
        if (data.message === 'registered') {
          // Auto-confirmed (email confirmation off) — the route set the session
          // cookies, so the user is logged in; go to their intended page.
          await refresh();
          router.push(callbackUrl);
          router.refresh();
          setIsLoading(false);
        } else {
          // Confirmation required — show the verification-sent screen.
          setPendingEmail(email);
          setIsLoading(false);
        }
      }
    } catch {
      setError(getT(locale, 'auth.genericError'));
      setIsLoading(false);
    }
  };

  // Verification screen (after register OR unverified login).
  if (pendingEmail) {
    const title = needsVerification ? getT(locale, 'auth.pleaseVerifyFirst') : getT(locale, 'auth.verifyEmailTitle');
    const msg = needsVerification
      ? getT(locale, 'auth.pleaseVerifyFirst')
      : getT(locale, 'auth.verificationSent').replace('{email}', pendingEmail);
    return (
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="font-playfair text-2xl">{title}</CardTitle>
          <CardDescription>{msg}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
          <Button onClick={resend} className="w-full" disabled={isLoading || cooldown > 0}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {cooldown > 0
              ? `${getT(locale, 'auth.resendVerification')} (${cooldown}s)`
              : getT(locale, 'auth.resendVerification')}
          </Button>
          <div className="text-center text-sm">
            <Link href={`/${locale}/account/login`} className="text-primary hover:underline">
              <span className="inline-flex items-center gap-1">
                <ArrowLeft className="h-3 w-3" /> {getT(locale, 'auth.backToLogin')}
              </span>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Gem className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="font-playfair text-2xl">
          {isLogin ? getT(locale, 'auth.login') : getT(locale, 'auth.register')}
        </CardTitle>
        <CardDescription>
          {isLogin ? getT(locale, 'auth.loginDesc') : getT(locale, 'auth.registerDesc')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {!isLogin && (
            <div className="space-y-2">
              <Label htmlFor="name">{getT(locale, 'auth.fullName')}</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">{getT(locale, 'auth.email')}</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">{getT(locale, 'auth.password')}</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={isLogin ? 'current-password' : 'new-password'} />
          </div>

          {!isLogin && (
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{getT(locale, 'auth.confirmPassword')}</Label>
              <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
            </div>
          )}

          {isLogin && (
            <div className="flex justify-end">
              <Link href={`/${locale}/account/forgot-password`} className="text-sm text-primary hover:underline">
                {getT(locale, 'auth.forgotPassword')}
              </Link>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLogin ? getT(locale, 'auth.signIn') : getT(locale, 'auth.signUp')}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center border-t pt-4 text-sm">
        {isLogin ? (
          <>
            {getT(locale, 'auth.noAccount')}{' '}
            <Link href={`/${locale}/account/register`} className="text-primary hover:underline">{getT(locale, 'auth.register')}</Link>
          </>
        ) : (
          <>
            {getT(locale, 'auth.hasAccount')}{' '}
            <Link href={`/${locale}/account/login`} className="text-primary hover:underline">{getT(locale, 'auth.login')}</Link>
          </>
        )}
      </CardFooter>
    </Card>
  );
}