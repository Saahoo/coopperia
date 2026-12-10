import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';
import { publicSupabaseConfig } from './config';

/**
 * Refreshes the Supabase session (rotates the access token) and returns a
 * response carrying the refreshed cookies. Call from middleware/proxy.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Keep public pages usable when authentication configuration is missing.
  let config;
  try { config = publicSupabaseConfig(); } catch { return response; }
  const supabase = createServerClient(
    config.url,
    config.key,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  await supabase.auth.getUser(); // validates/refreshes the session

  return response;
}