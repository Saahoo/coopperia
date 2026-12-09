import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { checkRateLimit, recordSend, generateToken, tokenExpiry } from '@/lib/rate-limit';
import { sendVerificationEmail } from '@/lib/email';

// Member registration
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

    const exists = await db.user.findUnique({ where: { email } });
    if (exists) return NextResponse.json({ error: 'Email already in use' }, { status: 409 });

    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = await db.user.create({
      data: { email, name: body.name, passwordHash, role: 'USER', emailVerified: null }, // PENDING verification
    });

    // Single-use, 24h verification token.
    const token = generateToken();
    await db.verificationToken.deleteMany({ where: { identifier: email } });
    await db.verificationToken.create({ data: { identifier: email, token, expires: tokenExpiry() } });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verifyUrl = `${appUrl}/verify-email?token=${encodeURIComponent(token)}${locale === 'tr' ? '&locale=tr' : ''}`;
    const sent = await sendVerificationEmail({ to: email, name: user.name || undefined, verifyUrl, locale });
    if (!sent.success) {
      console.error('[register] verification email failed for', email, sent.error);
      // Clean up the pending account so the user can retry cleanly once email is configured.
      await db.user.delete({ where: { id: user.id } }).catch(() => {});
      await db.verificationToken.deleteMany({ where: { identifier: email } }).catch(() => {});
      return NextResponse.json({ error: 'verification_email_failed' }, { status: 502 });
    }

    // Success WITHOUT a session — the user must verify before signing in.
    return NextResponse.json(
      { user: { id: user.id, email: user.email, name: user.name }, message: 'verification_sent' },
      { status: 201 }
    );
  } catch (err) {
    console.error('[register] failed:', err);
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}