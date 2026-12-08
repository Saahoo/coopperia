import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// List my return requests
export async function GET() {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const returns = await db.return.findMany({
      where: { userId: session!.user.id },
      orderBy: { createdAt: 'desc' },
      include: { order: { select: { orderNumber: true, status: true, total: true } } },
    });
    return NextResponse.json({
      returns: returns.map(r => ({
        id: r.id,
        orderId: r.orderId,
        orderNumber: r.order.orderNumber,
        reason: r.reason,
        status: r.status,
        refundAmount: Number(r.refundAmount),
        items: r.items,
        createdAt: r.createdAt,
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load returns' }, { status: 500 });
  }
}

// Request a return from a delivered order
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const body = await request.json();

    if (!body.orderId || !body.reason) {
      return NextResponse.json({ error: 'orderId and reason are required' }, { status: 400 });
    }

    const order = await db.order.findFirst({
      where: { id: body.orderId, userId: session!.user.id, status: 'DELIVERED' },
      include: { items: true },
    });
    if (!order) return NextResponse.json({ error: 'Only delivered orders can be returned' }, { status: 400 });

    // Return window: 30 days
    if (Date.now() - order.createdAt.getTime() > 30 * 24 * 60 * 60 * 1000) {
      return NextResponse.json({ error: 'Return window has expired (30 days)' }, { status: 400 });
    }

    const items = Array.isArray(body.items) ? body.items : [];
    const refundAmount = items.reduce((sum: number, it: any) => {
      const oi = order.items.find(i => i.id === it.orderItemId);
      return sum + (oi ? Number(oi.total) * (it.quantity || 1) : 0);
    }, 0);

    const ret = await db.return.create({
      data: {
        orderId: order.id,
        userId: session!.user.id,
        reason: body.reason,
        items: items as any,
        status: 'requested',
        refundAmount,
      },
    });
    return NextResponse.json({ return: ret }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to request return' }, { status: 500 });
  }
}