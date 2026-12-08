import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;

    const order = await db.order.findUnique({
      where: { id, userId: session!.user.id },
      include: {
        items: {
          include: { product: { select: { name: true, images: true, slug: true } } },
        },
        trackingEvents: { orderBy: { createdAt: 'asc' } },
        returns: true,
      },
    });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    return NextResponse.json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        subtotal: Number(order.subtotal),
        discount: Number(order.discount),
        shippingCost: Number(order.shippingCost),
        tax: Number(order.tax),
        total: Number(order.total),
        currency: order.currency,
        notes: order.notes,
        shippingAddress: order.shippingAddress,
        billingAddress: order.billingAddress,
        carrier: order.carrier,
        trackingNumber: order.trackingNumber,
        trackingUrl: order.trackingUrl,
        shippedAt: order.shippedAt,
        deliveredAt: order.deliveredAt,
        createdAt: order.createdAt,
        items: order.items.map(i => ({
          id: i.id,
          productId: i.productId,
          name: (i.productSnapshot as any)?.name ?? i.product?.name ?? '',
          image: (i.productSnapshot as any)?.images?.[0] ?? i.product?.images?.[0] ?? null,
          variant: (i.productSnapshot as any)?.variant ?? null,
          quantity: i.quantity,
          price: Number(i.price),
          total: Number(i.total),
        })),
        trackingEvents: order.trackingEvents.map(e => ({
          status: e.status,
          location: e.location,
          description: e.description,
          createdAt: e.createdAt,
        })),
        returns: order.returns.map(r => ({
          id: r.id,
          status: r.status,
          reason: r.reason,
          refundAmount: Number(r.refundAmount),
          createdAt: r.createdAt,
        })),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load order' }, { status: 500 });
  }
}