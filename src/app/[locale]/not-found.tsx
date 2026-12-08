'use client';

import Link from 'next/link';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const { locale } = useStore();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-playfair text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 font-playfair text-2xl font-bold">
        {getT(locale, 'notFound.title')}
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {getT(locale, 'notFound.description')}
      </p>
      <Button asChild className="mt-6 min-h-[44px]">
        <Link href={`/${locale}`}>{getT(locale, 'notFound.home')}</Link>
      </Button>
    </div>
  );
}