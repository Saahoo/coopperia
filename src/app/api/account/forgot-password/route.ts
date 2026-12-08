import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { randomBytes } from 'crypto';

// Request a password reset token
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.email) return NextResponse.json({ error: 'Email is required' }, { status: 400 });

    const user = await db.user.findUnique({ where: { email: body.email } });
    if (!user) {
      // Don't leak whether the email exists
      return NextResponse.json({ success: true, message: 'If that email exists, a reset link has been sent' });
    }

    const token = randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.verificationToken.upsert({
      where: { identifier_token: { identifier: `reset:${user.id}`, token } },
      create: { identifier: `reset:${user.id}`, token, expires },
      update: { token, expires },
    });

    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const resetUrl = `${baseUrl}/account/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;

    // In production, email this link via sendEmail. Logged for dev.
    console.log(`[PasswordReset] ${user.email}: ${resetUrl}`);

    return NextResponse.json({ success: true, message: 'If that email exists, a reset link has been sent' });
  } catch {
    return NextResponse.json({ error: 'Failed to request reset' }, { status: 500 });
  }
}