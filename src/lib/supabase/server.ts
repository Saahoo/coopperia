import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { publicSupabaseConfig } from './config';

/**
 * Supabase client for Server Components / Route Handlers / Server Actions.
 * Reads the auth session cookies. Note: setAll is a no-op in pure Server
 * Components (can't set cookies) — token refresh is handled in middleware.
 */
export async function createSupabaseServerClient() {
  const { url, key } = publicSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set({ name, value, ...options })
          );
        } catch {
          // Ignore when called from a Server Component.
        }
      },
    },
  });
}