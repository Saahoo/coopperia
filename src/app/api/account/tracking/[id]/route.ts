import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// Get tracking details + events for an order (cargo tracking)
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;

    const order = await db.order.findUnique({
      where: { id, userId: session!.user.id },
      include: { trackingEvents: { orderBy: { createdAt: 'asc' } } },
    });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    // Build the canonical timeline from status
    const timeline = [
      { status: 'confirmed', label: 'Confirmed', done: order.createdAt <= new Date() },
      { status: 'picked_up', label: 'Picked up', done: !!order.shippedAt && order.shippedAt <= new Date() && (order.status === 'SHIPPED' || order.status === 'ON_THE_WAY' || order.status === 'DELIVERED') },
      { status: 'in_transit', label: 'In transit', done: ['SHIPPED', 'ON_THE_WAY', 'DELIVERED'].includes(order.status) },
      { status: 'out_for_delivery', label: 'Out for delivery', done: order.status === 'ON_THE_WAY' || order.status === 'DELIVERED' },
      { status: 'delivered', label: 'Delivered', done: order.status === 'DELIVERED' },
    ];

    const events = order.trackingEvents.length
      ? order.trackingEvents
      : timeline.filter(t => t.done).map((t, idx) => ({
          id: `derived-${t.status}`,
          status: t.status,
          location: null,
          description: t.label,
          createdAt: idx === 0 ? order.createdAt : order.shippedAt ?? order.deliveredAt ?? new Date(),
        }));

    return NextResponse.json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        carrier: order.carrier,
        trackingNumber: order.trackingNumber,
        trackingUrl: order.trackingUrl,
        shippedAt: order.shippedAt,
        deliveredAt: order.deliveredAt,
      },
      events: events.map(e => ({
        status: e.status,
        location: e.location,
        description: e.description,
        createdAt: e.createdAt,
      })),
      hasTracking: !!(order.trackingNumber || order.trackingUrl || order.carrier),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load tracking' }, { status: 500 });
  }
}