import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { checkRateLimit, recordSend, generateToken, tokenExpiry } from '@/lib/rate-limit';
import { sendVerificationEmail } from '@/lib/email';

/**
 * POST /api/account/resend-verification
 * Body: { email: string, locale?: 'en' | 'tr' }
 * Rate-limited (max 3/hour per address, 60s cooldown). Never reveals whether
 * the account exists or is already verified (anti-enumeration).
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || '').toLowerCase().trim();
    const locale = body?.locale === 'tr' ? 'tr' : 'en';

    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return NextResponse.json({ success: false, error: 'invalid_email' }, { status: 400 });
    }

    const rlKey = `verify:${email}`;
    const rl = checkRateLimit(rlKey);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: 'rate_limited', retryAfterMs: rl.retryAfterMs },
        { status: 429 }
      );
    }

    const user = await db.user.findUnique({ where: { email } });

    if (user && !user.emailVerified) {
      const token = generateToken();
      // Replace any previous outstanding tokens for this address.
      await db.verificationToken.deleteMany({ where: { identifier: email } });
      await db.verificationToken.create({
        data: { identifier: email, token, expires: tokenExpiry() },
      });

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
      const verifyUrl = `${appUrl}/verify-email?token=${encodeURIComponent(token)}${locale === 'tr' ? '&locale=tr' : ''}`;

      const sent = await sendVerificationEmail({
        to: email,
        name: user.name || undefined,
        verifyUrl,
        locale,
      });
      if (!sent.success) {
        console.error('[resend-verification] send failed for', email);
      }
    }

    recordSend(rlKey);
    // Generic success (no account enumeration).
    return NextResponse.json({ success: true, retryAfterMs: 60_000 });
  } catch (err) {
    console.error('[resend-verification]', err);
    return NextResponse.json({ success: false, error: 'server' }, { status: 500 });
  }
}