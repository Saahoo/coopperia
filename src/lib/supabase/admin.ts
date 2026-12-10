import { createClient } from '@supabase/supabase-js';
import { validateSupabaseConfig } from './config';

// Server-only privileged client: never import into a client component.
export function createSupabaseAdminClient() {
  const { url, key } = validateSupabaseConfig(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
