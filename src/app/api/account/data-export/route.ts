import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// GDPR data export — returns the member's personal data as JSON
export async function GET() {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const userId = session!.user.id;

    const [user, addresses, orders, wishlist, reviews, returns, paymentMethods, notifications] =
      await Promise.all([
        db.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true, image: true, role: true, createdAt: true } }),
        db.address.findMany({ where: { userId } }),
        db.order.findMany({ where: { userId }, include: { items: true } }),
        db.wishlistItem.findMany({ where: { userId }, include: { product: { select: { id: true, name: true, slug: true } } } }),
        db.review.findMany({ where: { userId } }),
        db.return.findMany({ where: { userId } }),
        db.paymentMethod.findMany({ where: { userId }, select: { id: true, provider: true, type: true, last4: true, brand: true, expMonth: true, expYear: true, isDefault: true, createdAt: true } }),
        db.notification.findMany({ where: { userId }, take: 100 }),
      ]);

    const exportData = {
      exportedAt: new Date().toISOString(),
      dataSubject: { id: user?.id, email: user?.email, name: user?.name, createdAt: user?.createdAt },
      addresses,
      orders: orders.map(o => ({ ...o, items: o.items })),
      wishlist: wishlist.map(w => w.product),
      reviews,
      returns,
      paymentMethods, // masked only, no tokens
      notifications,
      note: 'This is your personal data export provided under GDPR/KVKK rights.',
    };

    return NextResponse.json(exportData);
  } catch {
    return NextResponse.json({ error: 'Failed to export data' }, { status: 500 });
  }
}