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

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const ip = getClientIp(request);

    const log = await db.auditLog.findUnique({ where: { id } });
    if (!log) return jsonError('Audit log not found', 404);

    await db.auditLog.delete({ where: { id } });
    await logAudit('DELETE', 'AuditLog', id, { action: log.action, entity: log.entity }, session, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Audit Log Delete');
  }
}
