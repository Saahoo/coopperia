import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

// Reset password using a valid token
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, email, password } = body;

    if (!token || !email || !password) {
      return NextResponse.json({ error: 'token, email and password are required' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    const vToken = await db.verificationToken.findUnique({ where: { token } });
    if (!vToken || vToken.expires < new Date() || !vToken.identifier.startsWith('reset:')) {
      return NextResponse.json({ error: 'Invalid or expired reset token' }, { status: 400 });
    }

    const userId = vToken.identifier.replace('reset:', '');
    // Ensure the email matches
    const user = await db.user.findUnique({ where: { id: userId } });
    if (!user || user.email !== email) {
      return NextResponse.json({ error: 'Invalid or expired reset token' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await db.user.update({ where: { id: userId }, data: { passwordHash } });

    // Consume the token
    await db.verificationToken.delete({ where: { token } });

    return NextResponse.json({ success: true, message: 'Password updated' });
  } catch {
    return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}