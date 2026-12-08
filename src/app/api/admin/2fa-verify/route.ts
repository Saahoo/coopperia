import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { jsonError, handleError } from '@/lib/admin-auth';
import { authenticator } from '@otplib/preset-v11';

// Verify 2FA TOTP code during login (pre-session)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.email || !body.code) return jsonError('email and code are required');

    const user = await db.user.findUnique({
      where: { email: body.email },
      select: { id: true, totpSecret: true, twoFactorEnabled: true },
    });

    if (!user?.totpSecret) return jsonError('2FA not enabled for this account', 400);

    const isValid = authenticator.check(body.code, user.totpSecret);
    if (!isValid) return jsonError('Invalid verification code', 401);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, '2FA Verify');
  }
}
