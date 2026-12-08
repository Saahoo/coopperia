import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError, jsonError, getClientIp } from '@/lib/admin-auth';
import { AuditAction } from '@prisma/client';

async function logAudit(action: AuditAction, entity: string, entityId: string | null, details: unknown, session: any, ip: string) {
  try {
    await db.auditLog.create({
      data: { action, entity, entityId: entityId || undefined, details: details as any,
        userId: session?.user?.id, adminName: session?.user?.name || session?.user?.email, ipAddress: ip },
    });
  } catch (e) { console.error('Audit log failed:', e); }
}

export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const plan = searchParams.get('plan');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = {};
    if (status && status !== 'all') where.status = status;
    if (plan && plan !== 'all') where.plan = plan;

    const [subscriptions, total] = await Promise.all([
      db.subscription.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { user: { select: { name: true, email: true } } },
      }),
      db.subscription.count({ where }),
    ]);

    return NextResponse.json({ subscriptions, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleError(error, 'Subscriptions List');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);

    const sub = await db.subscription.create({
      data: {
        userId: body.userId || null,
        email: body.email || null,
        plan: body.plan || 'monthly',
        status: body.status || 'active',
        startDate: body.startDate ? new Date(body.startDate) : new Date(),
        endDate: body.endDate ? new Date(body.endDate) : null,
        renewalDate: body.renewalDate ? new Date(body.renewalDate) : null,
        amount: body.amount || 0,
      },
    });

    await logAudit('CREATE', 'Subscription', sub.id, { plan: sub.plan, status: sub.status }, session, ip);
    return NextResponse.json({ subscription: sub }, { status: 201 });
  } catch (error) {
    return handleError(error, 'Subscription Create');
  }
}