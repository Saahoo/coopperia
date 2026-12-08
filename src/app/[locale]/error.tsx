'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { locale } = useStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-playfair text-6xl font-bold text-primary">!</p>
      <h1 className="mt-4 font-playfair text-2xl font-bold">
        {mounted ? getT(locale, 'error.title') : 'Something went wrong'}
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {mounted ? getT(locale, 'error.description') : 'Please try again.'}
      </p>
      <Button onClick={reset} className="mt-6 min-h-[44px]">
        {mounted ? getT(locale, 'error.retry') : 'Retry'}
      </Button>
    </div>
  );
}