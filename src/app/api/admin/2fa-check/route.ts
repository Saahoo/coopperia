import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, jsonError } from '@/lib/admin-auth';

// Check if 2FA is required for the given email (used before password verification)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.email) return jsonError('email is required');

    // Find the user by email (may not be logged in yet)
    const user = await db.user.findUnique({
      where: { email: body.email },
      select: { id: true, role: true, twoFactorEnabled: true },
    });

    if (!user) return jsonError('User not found', 404);

    return NextResponse.json({ required: !!user.twoFactorEnabled, role: user.role });
  } catch (error) {
    console.error('2FA check error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}