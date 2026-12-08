import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// Remove a wishlist item
export async function DELETE(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    if (!productId) return NextResponse.json({ error: 'productId is required' }, { status: 400 });

    await db.wishlistItem.deleteMany({
      where: { userId: session!.user.id, productId },
    });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to remove from wishlist' }, { status: 500 });
  }
}