import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkRateLimit, recordSend } from '@/lib/rate-limit';
import { AuthConfigurationError } from '@/lib/supabase/config';

// Member registration via Supabase Auth. We link it to the app's custom User
// row (supabaseId) so addresses/cart/orders keep working.
// If email confirmation is OFF (auto-confirm), we mark the user verified, log
// them in (set the auth session cookies) and return 'registered'.
// If confirmation is ON, we return 'verification_sent' and the user verifies first.
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (typeof body.email !== 'string' || typeof body.password !== 'string' || typeof body.name !== 'string' || !body.name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.email.trim())) {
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
      if (error.status === 429) return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
      if (error.code === 'user_already_exists') return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
      // Don't disguise configuration, SMTP, network or password-policy failures
      // as a duplicate email or a successful verification email.
      return NextResponse.json({ error: 'Registration is temporarily unavailable. Please try again later.' }, { status: 503 });
    }

    if (!data.user) return NextResponse.json({ error: 'Registration failed' }, { status: 503 });
    if (!data.session) {
      // Confirmation is owned by Supabase, not Prisma. The callback will create
      // or link the app row only after email ownership has been verified.
      return NextResponse.json({ message: 'verification_sent' }, { status: 201 });
    }
    const row = await db.user.findUnique({ where: { email } });
    if (row?.supabaseId && row.supabaseId !== data.user.id) {
      await supabase.auth.signOut();
      return NextResponse.json({ error: 'Account link conflict. Contact the site administrator.' }, { status: 409 });
    }
    const passwordHash = await bcrypt.hash(body.password, 12);
    await db.user.upsert({
      where: { email },
      create: { email, name: body.name, role: 'USER', supabaseId: data.user.id, emailVerified: new Date(), passwordHash },
      update: { supabaseId: data.user.id, name: body.name, emailVerified: new Date(), passwordHash },
    });
    return NextResponse.json({ message: 'registered' }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof AuthConfigurationError ? err.message : 'Registration failed' }, { status: 503 });
  }
}