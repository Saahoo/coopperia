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

// Bulk operations: update status for multiple orders
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);
    const { ids, status, action } = body;

    if (!Array.isArray(ids) || ids.length === 0) return jsonError('ids array is required');

    if (action === 'delete') {
      const result = await db.order.deleteMany({ where: { id: { in: ids } } });
      await logAudit('DELETE', 'Order', null, { count: result.count, ids }, session, ip);
      return NextResponse.json({ success: true, count: result.count });
    }

    if (status) {
      const result = await db.order.updateMany({
        where: { id: { in: ids } },
        data: { status },
      });
      await logAudit('UPDATE', 'Order', null, { count: result.count, status, ids }, session, ip);
      return NextResponse.json({ success: true, count: result.count });
    }

    return jsonError('status or action is required');
  } catch (error) {
    return handleError(error, 'Orders Bulk');
  }
}