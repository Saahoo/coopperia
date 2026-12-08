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

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    const { id } = await params;
    const subscription = await db.subscription.findUnique({ where: { id }, include: { user: { select: { name: true, email: true } } } });
    if (!subscription) return jsonError('Subscription not found', 404);
    return NextResponse.json({ subscription });
  } catch (error) {
    return handleError(error, 'Subscription Get');
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;
    const { id } = await params;
    const body = await request.json();
    const ip = getClientIp(request);

    const existing = await db.subscription.findUnique({ where: { id } });
    if (!existing) return jsonError('Subscription not found', 404);

    const sub = await db.subscription.update({
      where: { id },
      data: {
        status: body.status || existing.status,
        plan: body.plan || existing.plan,
        endDate: body.endDate ? new Date(body.endDate) : existing.endDate,
        renewalDate: body.renewalDate ? new Date(body.renewalDate) : existing.renewalDate,
        amount: body.amount !== undefined ? body.amount : existing.amount,
      },
    });

    await logAudit('UPDATE', 'Subscription', id, { changes: { status: sub.status, plan: sub.plan } }, session, ip);
    return NextResponse.json({ subscription: sub });
  } catch (error) {
    return handleError(error, 'Subscription Update');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;
    const { id } = await params;
    const ip = getClientIp(request);

    await db.subscription.delete({ where: { id } });
    await logAudit('DELETE', 'Subscription', id, {}, session, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Subscription Delete');
  }
}