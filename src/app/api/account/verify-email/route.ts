import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * POST /api/account/verify-email
 * Body: { token: string }
 * Activates the account (sets emailVerified) and burns the token (single-use).
 * Returns the email (if the token row exists but is expired) so the UI can offer a resend.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = String(body?.token || '');
    if (!token) {
      return NextResponse.json({ success: false, error: 'missing_token' }, { status: 400 });
    }

    const vt = await db.verificationToken.findUnique({ where: { token } });

    if (!vt) {
      // Unknown / already-consumed / tampered token.
      return NextResponse.json({ success: false, error: 'invalid' }, { status: 400 });
    }

    if (vt.expires < new Date()) {
      // Expired — keep the row (so the UI can offer a resend to that address).
      return NextResponse.json(
        { success: false, error: 'expired', email: vt.identifier },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({ where: { email: vt.identifier } });
    if (!user) {
      await db.verificationToken.deleteMany({ where: { identifier: vt.identifier } });
      return NextResponse.json({ success: false, error: 'invalid' }, { status: 400 });
    }

    if (user.emailVerified) {
      // Already verified — burn leftover tokens, treat as success.
      await db.verificationToken.deleteMany({ where: { identifier: vt.identifier } });
      return NextResponse.json({ success: true, verified: true, alreadyVerified: true });
    }

    await db.user.update({ where: { id: user.id }, data: { emailVerified: new Date() } });
    // Single-use: remove this token and any siblings for this email.
    await db.verificationToken.deleteMany({ where: { identifier: vt.identifier } });

    return NextResponse.json({ success: true, verified: true });
  } catch (err) {
    console.error('[verify-email]', err);
    return NextResponse.json({ success: false, error: 'server' }, { status: 500 });
  }
}