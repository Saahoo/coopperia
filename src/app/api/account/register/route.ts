import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkRateLimit, recordSend } from '@/lib/rate-limit';

// Member registration via Supabase Auth. We link it to the app's custom User
// row (supabaseId) so addresses/cart/orders keep working.
// If email confirmation is OFF (auto-confirm), we mark the user verified, log
// them in (set the auth session cookies) and return 'registered'.
// If confirmation is ON, we return 'verification_sent' and the user verifies first.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.email || !body.password || !body.name) {
      return NextResponse.json({ error: 'Name, email and password are required' }, { status: 400 });
    }
    if (body.password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }
    if (body.confirmPassword && body.confirmPassword !== body.password) {
      return NextResponse.json({ error: 'Passwords do not match' }, { status: 400 });
    }

    const locale = body?.locale === 'tr' ? 'tr' : 'en';
    const email = String(body.email).toLowerCase().trim();

    // Per-IP signup throttle (abuse / spam signups).
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';
    const signupRl = checkRateLimit(`signup:ip:${ip}`);
    if (!signupRl.allowed) {
      return NextResponse.json({ error: 'Too many sign-up attempts. Please try again later.' }, { status: 429 });
    }
    recordSend(`signup:ip:${ip}`);

    const existing = await db.user.findUnique({ where: { email } });
    if (existing?.emailVerified) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
    }

    const supabase = await createSupabaseServerClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;

    const { data, error } = await supabase.auth.signUp({
      email,
      password: body.password,
      options: {
        data: { name: body.name },
        emailRedirectTo: `${appUrl}/${locale}/auth/callback`,
      },
    });

    if (error) {
          const rl = error.status === 429 || /rate limit/i.test(error.message ?? '') || (error as any).code === 'over_email_send_rate_limit';
          if (rl) {
            return NextResponse.json(
              { error: 'rate_limited', message: 'Too many sign-up attempts. Please try again later.' },
              { status: 429 }
            );
          }
          // If there's a pending (unconfirmed) account, resend the confirmation.
          if (existing && !existing.emailVerified) {
            await supabase.auth
              .resend({ type: 'signup', email, options: { emailRedirectTo: `${appUrl}/${locale}/auth/callback` } })
              .catch(() => {});
            return NextResponse.json({ message: 'verification_sent' }, { status: 201 });
          }
          return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
        }

    if (data.user) {
      const row = await db.user.findUnique({ where: { email } });
      const verified = new Date();
      const password = body.password || '';
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(password, saltRounds);
      if (data.session) {
        // Auto-confirmed (email confirmation off): mark verified + log the user in.
        // Also hash the password so Credentials login works.
        if (row) {
          await db.user.update({
            where: { id: row.id },
            data: { supabaseId: data.user.id, name: body.name, emailVerified: verified, passwordHash },
          });
        } else {
          await db.user.create({
            data: { email, name: body.name, role: 'USER', supabaseId: data.user.id, emailVerified: verified, passwordHash },
          });
        }
        await supabase.auth.setSession(data.session);
        return NextResponse.json({ user: { email, name: body.name }, message: 'registered' }, { status: 201 });
      }
      // Confirmation required (email confirmation on): user verifies first.
      // Store password hash so the user can log in after verification.
      if (row) {
        await db.user.update({
          where: { id: row.id },
          data: { supabaseId: data.user.id, name: body.name, emailVerified: row.emailVerified, passwordHash },
        });
      } else {
        await db.user.create({
          data: { email, name: body.name, role: 'USER', supabaseId: data.user.id, emailVerified: null, passwordHash },
        });
      }
      return NextResponse.json({ user: { email, name: body.name }, message: 'verification_sent' }, { status: 201 });
    }

    return NextResponse.json({ message: 'verification_sent' }, { status: 201 });
  } catch (err) {
    console.error('[register] failed:', err);
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}