'use client';

import { usePathname } from 'next/navigation';
import { useStore } from './store';

/**
 * Resolve the active locale from the URL first, falling back to the persisted
 * store locale. This keeps account pages on /tr/... in Turkish even when the
 * stored locale is still "en" from an earlier visit.
 */
export function useLocale() {
  const pathname = usePathname();
  const { locale: storeLocale } = useStore();

  if (pathname?.startsWith('/tr/')) return 'tr' as const;
  if (pathname?.startsWith('/en/')) return 'en' as const;
  return storeLocale;
}