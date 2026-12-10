'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

function VerifyInner() {
  const { locale: storeLocale } = useStore();
  const searchParams = useSearchParams();
  const router = useRouter();
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') || 'signup';
  const next = searchParams.get('next') || '';
  const err = searchParams.get('error');
  const locale = storeLocale === 'tr' ? 'tr' : 'en';
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (code || tokenHash) {
      // Hand off to the server-side callback (bazaar-style): it exchanges the
      // code/OTP, marks the app user verified and redirects into the app.
      const params = new URLSearchParams();
      if (code) params.set('code', code);
      if (tokenHash) params.set('token_hash', tokenHash);
      params.set('type', type);
      if (next) params.set('next', next);
      router.replace(`/${locale}/auth/callback?${params.toString()}`);
      return;
    }
    if (err) {
      setState('error');
      return;
    }
    // No params — fallback: check your inbox / request a new one.
    setState('success');
    setNotice(getT(locale, 'auth.verificationSent'));
  }, [code, tokenHash, type, next, err, locale, router]);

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
              ? notice || getT(locale, 'auth.emailVerifiedDesc')
              : getT(locale, 'auth.verificationInvalid')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-center text-sm">
          <Link href={`/${locale}/account/login`} className="text-primary hover:underline">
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