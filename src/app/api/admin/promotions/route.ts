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
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = {};
    if (status && status !== 'all') where.isActive = status === 'true';

    const [promotions, total] = await Promise.all([
      db.promotion.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.promotion.count({ where }),
    ]);

    return NextResponse.json({ promotions, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleError(error, 'Promotions List');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);

    const promo = await db.promotion.create({
      data: {
        code: body.code,
        description: body.description || body.name || null,
        type: body.type || 'PERCENT',
        value: body.value,
        minSpend: body.minOrderValue || body.minSpend || null,
        maxUses: body.usageLimit || body.maxUses || null,
        startsAt: body.startsAt ? new Date(body.startsAt) : new Date(),
        endsAt: body.endsAt ? new Date(body.endsAt) : null,
        isActive: body.active !== undefined ? body.active : true,
      },
    });

    await logAudit('CREATE', 'Promotion', promo.id, { code: promo.code, value: promo.value }, session, ip);
    return NextResponse.json({ promotion: promo }, { status: 201 });
  } catch (error) {
    return handleError(error, 'Promotion Create');
  }
}