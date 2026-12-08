import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

const CANCELABLE = ['PENDING', 'PROCESSING'];

// Cancel an order (only if status allows)
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;

    const order = await db.order.findUnique({ where: { id, userId: session!.user.id } });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    if (!CANCELABLE.includes(order.status)) {
      return NextResponse.json({ error: 'This order can no longer be cancelled' }, { status: 400 });
    }

    const updated = await db.order.update({
      where: { id },
      data: { status: 'CANCELLED', paymentStatus: order.paymentStatus === 'PENDING' ? 'FAILED' : order.paymentStatus },
    });

    return NextResponse.json({ order: { id: updated.id, status: updated.status } });
  } catch {
    return NextResponse.json({ error: 'Failed to cancel order' }, { status: 500 });
  }
}