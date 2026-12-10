import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { AuthConfigurationError } from '@/lib/supabase/config';
import { MFA_COOKIE } from '@/lib/supabase/mfa-proof';
import { checkRateLimit, recordSend } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || typeof body.password !== 'string' || !body.password) return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    const key = `signin:${email}`;
    if (!checkRateLimit(key).allowed) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
    const supabase = await createSupabaseServerClient();
    (await cookies()).delete(MFA_COOKIE);
    let result = await supabase.auth.signInWithPassword({ email, password: body.password });
    if (result.error?.code === 'invalid_credentials') {
      const legacy = await db.user.findUnique({ where: { email } });
      // Migrate only an unlinked, verified account after proving its existing
      // password. Never overwrite an existing Supabase identity on a conflict.
      if (legacy && !legacy.supabaseId && legacy.emailVerified && legacy.passwordHash && await bcrypt.compare(body.password, legacy.passwordHash)) {
        const admin = createSupabaseAdminClient();
        const { data, error } = await admin.auth.admin.createUser({ email, password: body.password, email_confirm: true });
        if (!error && data.user) {
          try {
            await db.user.update({ where: { id: legacy.id, AND: [{ supabaseId: null }] }, data: { supabaseId: data.user.id } });
          } catch (error) {
            await admin.auth.admin.deleteUser(data.user.id);
            throw error;
          }
          result = await supabase.auth.signInWithPassword({ email, password: body.password });
        }
      }
    }
    if (result.error || !result.data.session) {
      recordSend(key);
      const needsVerification = result.error?.code === 'email_not_confirmed';
      return NextResponse.json({ error: needsVerification ? 'EMAIL_NOT_VERIFIED' : 'Invalid email or password' }, { status: 401 });
    }
    const row = await db.user.findUnique({ where: { supabaseId: result.data.user.id } })
      ?? await db.user.findUnique({ where: { email } });
    if (!row || (row.supabaseId && row.supabaseId !== result.data.user.id)) {
      await supabase.auth.signOut();
      return NextResponse.json({ error: 'Account is not linked. Contact the site administrator.' }, { status: 403 });
    }
    if (body.admin === true && row.role !== 'ADMIN') {
      await supabase.auth.signOut();
      return NextResponse.json({ error: 'Administrator access is required' }, { status: 403 });
    }
    return NextResponse.json({ success: true, requiresMfa: row.twoFactorEnabled });
  } catch (error) {
    return NextResponse.json({ error: error instanceof AuthConfigurationError ? error.message : 'Sign in is temporarily unavailable' }, { status: 503 });
  }
}
