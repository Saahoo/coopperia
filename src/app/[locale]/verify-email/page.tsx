'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, CheckCircle2, AlertCircle, Mail } from 'lucide-react';

function VerifyInner() {
  const { locale: storeLocale } = useStore();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const locale = searchParams.get('locale') === 'tr' ? 'tr' : storeLocale;
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [email, setEmail] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!token) {
        setState('error');
        setError(getT(locale, 'auth.verificationInvalid'));
        return;
      }
      try {
        const res = await fetch('/api/account/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (data.success) {
          setState('success');
          setError('');
        } else {
          setState('error');
          setError(getT(locale, 'auth.verificationInvalid'));
          if (data.email) setEmail(data.email);
        }
      } catch {
        if (!cancelled) {
          setState('error');
          setError(getT(locale, 'auth.verifyFailed'));
        }
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [token, locale]);

  const resend = async () => {
    setNotice('');
    try {
      const res = await fetch('/api/account/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale }),
      });
      const data = await res.json();
      if (res.ok) {
        setCooldown(60);
        setNotice(getT(locale, 'auth.resendSent'));
      } else if (res.status === 429) {
        setCooldown(data.retryAfterMs ? Math.ceil(data.retryAfterMs / 1000) : 60);
        setError(getT(locale, 'auth.resendCooldown'));
      } else {
        setNotice(getT(locale, 'auth.resendSent'));
      }
    } catch {
      setError(getT(locale, 'auth.verifyFailed'));
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          {state === 'loading' ? (
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          ) : state === 'success' ? (
            <CheckCircle2 className="h-6 w-6 text-primary" />
          ) : (
            <AlertCircle className="h-6 w-6 text-destructive" />
          )}
        </div>
        <CardTitle className="font-playfair text-2xl">
          {state === 'loading'
            ? getT(locale, 'auth.verifying')
            : state === 'success'
              ? getT(locale, 'auth.emailVerified')
              : getT(locale, 'auth.verifyEmailTitle')}
        </CardTitle>
        <CardDescription>
          {state === 'loading'
            ? ''
            : state === 'success'
              ? getT(locale, 'auth.emailVerifiedDesc')
              : error}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {notice && <div className="rounded-md bg-primary/10 p-3 text-center text-sm text-primary">{notice}</div>}
        {state === 'error' && email && (
          <Button onClick={resend} className="w-full" disabled={cooldown > 0}>
            {cooldown > 0
              ? `${getT(locale, 'auth.resendVerification')} (${cooldown}s)`
              : getT(locale, 'auth.resendVerification')}
          </Button>
        )}
        <div className="text-center text-sm">
          <Link href={`/${storeLocale}/account/login`} className="text-primary hover:underline">
            {getT(locale, 'auth.backToLogin')}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 items-center justify-center bg-muted/30 px-4 py-12">
        <Suspense fallback={<div className="text-muted-foreground">…</div>}>
          <VerifyInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}