import { cookies } from 'next/headers';
import { createSupabaseServerClient } from './server';
import { db } from '@/lib/db';
import { MFA_COOKIE, verifyMfaProof } from './mfa-proof';
import { AuthConfigurationError } from './config';

export type AppUser = {
  id: string;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
  image: string | null;
};

/** Password-authenticated context. Only the MFA challenge endpoints may use this
 * directly; application authorization must use getCurrentUser/auth instead. */
export async function getAuthContext() {
  let supabase;
  try { supabase = await createSupabaseServerClient(); } catch (error) {
    // Missing configuration cannot authenticate anyone, but must not crash the
    // public login page while it checks whether to redirect a signed-in user.
    if (error instanceof AuthConfigurationError) return null;
    throw error;
  }
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user || !user.email_confirmed_at) return null;
  let row = await db.user.findUnique({ where: { supabaseId: user.id } });
  if (!row && user.email) {
    const legacy = await db.user.findUnique({ where: { email: user.email.toLowerCase() } });
    // Never attach a different Supabase identity to an already linked account.
    if (legacy && !legacy.supabaseId) {
      row = await db.user.update({ where: { id: legacy.id, AND: [{ supabaseId: null }] }, data: { supabaseId: user.id } });
    }
  }
  if (!row) return null;
  if (user.email && row.email !== user.email.toLowerCase()) {
    row = await db.user.update({ where: { id: row.id }, data: { email: user.email.toLowerCase() } });
  }
  // getUser above validates the identity; read only this validated user's session.
  const { data: { session } } = await supabase.auth.getSession();
  let sessionId = '';
  try {
    const claims = JSON.parse(Buffer.from(session!.access_token.split('.')[1], 'base64url').toString());
    if (claims.sub === user.id && typeof claims.session_id === 'string') sessionId = claims.session_id;
  } catch { /* A missing session id cannot authorize MFA. */ }
  return { row, sessionId };
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const context = await getAuthContext();
  if (!context) return null;
  const { row, sessionId } = context;
  if (row.twoFactorEnabled) {
    const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    if (!row.totpSecret || !verifyMfaProof((await cookies()).get(MFA_COOKIE)?.value, row.id, sessionId, row.totpSecret, secret)) return null;
  }
  return { id: row.id, email: row.email, name: row.name, role: row.role, image: row.image };
}

export async function auth() {
  const user = await getCurrentUser();
  return user ? { user } : null;
}
export const requireUser = auth;
export async function requireAdmin() {
  const session = await auth();
  return session?.user.role === 'ADMIN' ? session : null;
}
