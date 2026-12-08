import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError, jsonError, getClientIp } from '@/lib/admin-auth';
import { AuditAction } from '@prisma/client';

async function logAudit(
  action: AuditAction,
  entity: string,
  entityId: string | null,
  details: unknown,
  session: any,
  ip: string
) {
  try {
    await db.auditLog.create({
      data: {
        action,
        entity,
        entityId: entityId || undefined,
        details: details as any,
        userId: session?.user?.id,
        adminName: session?.user?.name || session?.user?.email,
        ipAddress: ip,
      },
    });
  } catch (e) {
    console.error('Audit log failed:', e);
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const order = await db.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, addresses: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true, images: true } } } },
      },
    });

    if (!order) return jsonError('Order not found', 404);

    // Get status history from audit logs
    const history = await db.auditLog.findMany({
      where: { entity: 'Order', entityId: id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ order, history });
  } catch (error) {
    return handleError(error, 'Order Detail');
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const body = await request.json();
    const ip = getClientIp(request);

    const existing = await db.order.findUnique({ where: { id } });
    if (!existing) return jsonError('Order not found', 404);

    const order = await db.order.update({
      where: { id },
      data: {
        ...(body.status && { status: body.status }),
        ...(body.paymentStatus && { paymentStatus: body.paymentStatus }),
        ...(body.notes !== undefined && { notes: body.notes }),
        ...(body.shippingAddress && { shippingAddress: body.shippingAddress }),
        ...(body.billingAddress !== undefined && { billingAddress: body.billingAddress }),
        ...(body.total !== undefined && { total: body.total }),
      },
      include: { items: true, user: true },
    });

    await logAudit(
      'UPDATE',
      'Order',
      id,
      { changes: body, previousStatus: existing.status, newStatus: body.status },
      session,
      ip
    );
    return NextResponse.json({ order });
  } catch (error) {
    return handleError(error, 'Order Update');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const ip = getClientIp(request);

    const order = await db.order.findUnique({ where: { id } });
    if (!order) return jsonError('Order not found', 404);

    await db.order.delete({ where: { id } });
    await logAudit('DELETE', 'Order', id, { orderNumber: order.orderNumber }, session, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Order Delete');
  }
}