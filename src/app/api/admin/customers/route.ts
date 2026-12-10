import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError, jsonError, getClientIp } from '@/lib/admin-auth';
import { AuditAction } from '@prisma/client';
import { createAppUser } from '@/lib/supabase/provision';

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
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const includeOrders = searchParams.get('includeOrders') === 'true';

    const where: any = { role: 'USER' };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [customers, total] = await Promise.all([
      db.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true, name: true, email: true, image: true, role: true, createdAt: true,
          _count: { select: { orders: true } },
          ...(includeOrders ? { orders: { select: { id: true, orderNumber: true, status: true, total: true, createdAt: true } } } : {}),
        },
      }),
      db.user.count({ where }),
    ]);

    return NextResponse.json({ customers, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleError(error, 'Customers List');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);
    if (!body.email) return jsonError('email is required');

    const existing = await db.user.findUnique({ where: { email: body.email } });
    if (existing) return jsonError('Email already exists', 409);

    if (typeof body.password !== 'string' || body.password.length < 8) return jsonError('Password must be at least 8 characters');
    const user = await createAppUser({ email: body.email, name: body.name, password: body.password, role: body.role === 'ADMIN' ? 'ADMIN' : 'USER' });

    await logAudit('CREATE', 'Customer', user.id, { email: user.email, role: user.role }, session, ip);
    return NextResponse.json({ customer: { id: user.id, email: user.email, name: user.name, role: user.role } }, { status: 201 });
  } catch (error) {
    return handleError(error, 'Customer Create');
  }
}