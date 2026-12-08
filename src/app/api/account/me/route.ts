import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// Get the current member profile
export async function GET() {
  try {
    const { session, error } = await requireUser();
    if (error) return error;

    const user = await db.user.findUnique({
      where: { id: session!.user.id },
      select: {
        id: true, email: true, name: true, image: true, role: true,
        createdAt: true, twoFactorEnabled: true,
        _count: {
          select: {
            orders: true, addresses: true, wishlist: true, reviews: true, returns: true,
            paymentMethods: true, notifications: true,
          },
        },
      },
    });
    if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}