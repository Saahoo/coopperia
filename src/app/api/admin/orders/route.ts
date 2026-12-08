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

export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const lowStock = searchParams.get('lowStock') === 'true';

    const where: any = {};
    if (status && status !== 'all') where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (from) where.createdAt = { ...(where.createdAt || {}), gte: new Date(from) };
    if (to) where.createdAt = { ...(where.createdAt || {}), lte: new Date(to) };
    if (lowStock) {
      where.items = { some: { product: { stock: { lt: 5 } } } };
    }

    const [orders, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { name: true, email: true } },
          _count: { select: { items: true } },
        },
      }),
      db.order.count({ where }),
    ]);

    return NextResponse.json({ orders, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleError(error, 'Orders List');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);

    if (!body.orderNumber || !body.email) {
      return jsonError('orderNumber and email are required');
    }

    const order = await db.order.create({
      data: {
        orderNumber: body.orderNumber,
        email: body.email,
        userId: body.userId || null,
        status: body.status || 'PENDING',
        paymentStatus: body.paymentStatus || 'PENDING',
        subtotal: body.subtotal || 0,
        discount: body.discount || 0,
        shippingCost: body.shippingCost || 0,
        tax: body.tax || 0,
        total: body.total || 0,
        currency: body.currency || 'USD',
        shippingAddress: body.shippingAddress || {},
        billingAddress: body.billingAddress || null,
        notes: body.notes || null,
        items: {
          create: (body.items || []).map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity || 1,
            price: item.price || 0,
            total: (item.price || 0) * (item.quantity || 1),
            productSnapshot: item.productSnapshot || {},
          })),
        },
      },
      include: { items: true, user: true },
    });

    await logAudit('CREATE', 'Order', order.id, { orderNumber: order.orderNumber }, session, ip);
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return handleError(error, 'Order Create');
  }
}