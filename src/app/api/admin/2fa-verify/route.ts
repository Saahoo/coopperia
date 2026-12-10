import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { authenticator } from '@otplib/preset-default';
import { getAuthContext } from '@/lib/supabase/auth';
import { createMfaProof, MFA_COOKIE, MFA_MAX_AGE } from '@/lib/supabase/mfa-proof';
import { allowMfaAttempt } from '@/lib/supabase/mfa-attempts';

export async function POST(request: NextRequest) {
  const context = await getAuthContext();
  if (!context) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { row, sessionId } = context;
  if (!await allowMfaAttempt(row.id)) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
  const { code } = await request.json();
  if (!row.twoFactorEnabled || !row.totpSecret || !sessionId || typeof code !== 'string' || !/^\d{6}$/.test(code) || !authenticator.check(code, row.totpSecret)) {
    return NextResponse.json({ error: 'Invalid verification code' }, { status: 401 });
  }
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) return NextResponse.json({ error: 'Authentication is not configured' }, { status: 503 });
  (await cookies()).set(MFA_COOKIE, createMfaProof(row.id, sessionId, row.totpSecret, secret), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: MFA_MAX_AGE,
  });
  return NextResponse.json({ success: true });
}
