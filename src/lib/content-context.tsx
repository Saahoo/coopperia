'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { t } from '@/i18n';

type ContentMap = Record<string, string>;

const ContentContext = createContext<ContentMap>({});

export function ContentProvider({
  initialContent,
  children,
}: {
  initialContent: ContentMap;
  children: ReactNode;
}) {
  return <ContentContext.Provider value={initialContent}>{children}</ContentContext.Provider>;
}

export function useContentMap(): ContentMap {
  return useContext(ContentContext);
}

export function useC(
  locale: string,
  key: string,
  fallbackKey?: string,
  fallback?: string,
): string {
  const content = useContentMap();
  const value = content[key];
  if (typeof value === 'string' && value.trim() !== '') return value;

  if (fallbackKey) {
    const localized = t(locale as 'en' | 'tr', fallbackKey);
    if (localized && localized !== fallbackKey) return localized;
  }
  return fallback ?? '';
}

export function useCImage(locale: string, key: string, fallbackKey?: string): string {
  const content = useContentMap();
  const value = content[key];
  if (typeof value === 'string' && value.trim() !== '') return value;

  if (fallbackKey) {
    const localized = t(locale as 'en' | 'tr', fallbackKey);
    if (localized && localized !== fallbackKey) return localized;
  }
  return '';
}