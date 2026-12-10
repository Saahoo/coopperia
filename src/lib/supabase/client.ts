import { createBrowserClient } from '@supabase/ssr';

import { publicSupabaseConfig } from './config';

/** Supabase client for Browser Components. */
export function createSupabaseBrowserClient() {
  const { url, key } = publicSupabaseConfig();
  return createBrowserClient(url, key);
}