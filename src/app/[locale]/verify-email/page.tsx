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
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

function VerifyInner() {
  const { locale: storeLocale } = useStore();
  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') || 'signup';
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    const client = createSupabaseBrowserClient();

    async function run() {
      try {
        if (code) {
          const { error: ex } = await client.auth.exchangeCodeForSession(code);
          if (ex) throw ex;
          // Mark the app user verified now that we have a session.
          const res = await fetch('/api/account/confirm', { method: 'POST' });
          const data = await res.json();
          if (!data.success) throw new Error('confirm_failed');
        } else if (tokenHash) {
          const { error: vo } = await client.auth.verifyOtp({ type: type as any, token_hash: tokenHash });
          if (vo) throw vo;
          const res = await fetch('/api/account/confirm', { method: 'POST' });
          const data = await res.json();
          if (!data.success) throw new Error('confirm_failed');
        } else {
          // Opened directly / link already used — nothing to exchange.
          if (!cancelled) {
            setState('success');
            setNotice(getT(storeLocale, 'auth.verificationSent'));
          }
          return;
        }
        if (!cancelled) {
          setState('success');
          setError('');
        }
      } catch {
        if (!cancelled) {
          setState('error');
          setError(getT(storeLocale, 'auth.verificationInvalid'));
        }
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [code, tokenHash, type, storeLocale]);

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
            ? getT(storeLocale, 'auth.verifying')
            : state === 'success'
              ? getT(storeLocale, 'auth.emailVerified')
              : getT(storeLocale, 'auth.verifyEmailTitle')}
        </CardTitle>
        <CardDescription>
          {state === 'loading'
            ? ''
            : state === 'success'
              ? notice || getT(storeLocale, 'auth.emailVerifiedDesc')
              : error}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {notice && <div className="rounded-md bg-primary/10 p-3 text-center text-sm text-primary">{notice}</div>}
        <div className="text-center text-sm">
          <Link href={`/${storeLocale}/account/login`} className="text-primary hover:underline">
            {getT(storeLocale, 'auth.backToLogin')}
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