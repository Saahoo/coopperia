import { createSupabaseServerClient } from './server';
import { db } from '@/lib/db';

export type AppUser = {
  id: string;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
  image: string | null;
};

/**
 * Resolves the app user (custom Prisma `User` row) for the current Supabase
 * session. The Supabase auth id is stored in `User.supabaseId` (falls back to
 * email for rows created before the link existed). Returns null if signed out
 * or if no matching app user exists.
 */
export async function getCurrentUser(): Promise<AppUser | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  let row = await db.user.findUnique({ where: { supabaseId: user.id } });
  if (!row) row = await db.user.findUnique({ where: { email: user.email } });
  if (!row) return null;

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    image: row.image,
  };
}

/**
 * NextAuth-compatible `auth()`: returns `{ user }` or `null`, with the same
 * shape the rest of the app already expects (id/email/name/role/image).
 */
export async function auth() {
  const user = await getCurrentUser();
  if (!user) return null;
  return { user: { ...user } };
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) return null;
  return { user };
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;
  return { user };
}