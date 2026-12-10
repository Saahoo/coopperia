import { db } from '@/lib/db';
import { createSupabaseAdminClient } from './admin';
import bcrypt from 'bcryptjs';
import type { Role } from '@prisma/client';

export async function createAppUser(input: { email: string; password: string; name?: string; role: Role }) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: input.email.trim().toLowerCase(), password: input.password,
    email_confirm: true, user_metadata: { name: input.name },
  });
  if (error || !data.user) throw new Error('Unable to create authentication account');
  try {
    return await db.user.create({ data: {
      email: data.user.email!, name: input.name, role: input.role,
      supabaseId: data.user.id, emailVerified: new Date(),
      passwordHash: await bcrypt.hash(input.password, 12),
    } });
  } catch (error) {
    // Don't leave an unusable auth account after a failed app-row write.
    await admin.auth.admin.deleteUser(data.user.id);
    throw error;
  }
}

export async function updateAppPassword(user: { id: string; supabaseId: string | null }, password: string) {
  if (!user.supabaseId) throw new Error('Sign in once to migrate this legacy account before changing its password');
  if (typeof password !== 'string' || password.length < 8) throw new Error('Password must be at least 8 characters');
  const { error } = await createSupabaseAdminClient().auth.admin.updateUserById(user.supabaseId, { password });
  if (error) throw new Error('Unable to update authentication password');
  return bcrypt.hash(password, 12);
}
