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
    const promotion = await db.promotion.findUnique({ where: { id } });
    if (!promotion) return jsonError('Promotion not found', 404);
    return NextResponse.json({ promotion });
  } catch (error) {
    return handleError(error, 'Promotion Get');
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;
    const { id } = await params;
    const body = await request.json();
    const ip = getClientIp(request);

    const existing = await db.promotion.findUnique({ where: { id } });
    if (!existing) return jsonError('Promotion not found', 404);

    const promo = await db.promotion.update({
      where: { id },
      data: {
        code: body.code || existing.code,
        description: body.description !== undefined ? body.description : (body.name !== undefined ? body.name : existing.description),
        type: body.type || existing.type,
        value: body.value !== undefined ? body.value : existing.value,
        minSpend: body.minSpend !== undefined ? body.minSpend : (body.minOrderValue !== undefined ? body.minOrderValue : existing.minSpend),
        maxUses: body.maxUses !== undefined ? body.maxUses : (body.usageLimit !== undefined ? body.usageLimit : existing.maxUses),
        startsAt: body.startsAt ? new Date(body.startsAt) : existing.startsAt,
        endsAt: body.endsAt ? new Date(body.endsAt) : existing.endsAt,
        isActive: body.isActive !== undefined ? body.isActive : (body.active !== undefined ? body.active : existing.isActive),
      },
    });

    await logAudit('UPDATE', 'Promotion', id, { code: promo.code }, session, ip);
    return NextResponse.json({ promotion: promo });
  } catch (error) {
    return handleError(error, 'Promotion Update');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;
    const { id } = await params;
    const ip = getClientIp(request);

    await db.promotion.delete({ where: { id } });
    await logAudit('DELETE', 'Promotion', id, {}, session, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Promotion Delete');
  }
}