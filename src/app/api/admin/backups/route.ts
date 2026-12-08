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

// List backup records (stored as notifications/audit logs metadata or settings)
export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    // Backups recorded in AuditLog with entity='Backup'
    const backups = await db.auditLog.findMany({
      where: { entity: 'Backup' },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: { id: true, createdAt: true, details: true, adminName: true, ipAddress: true },
    });
    return NextResponse.json({ backups });
  } catch (error) {
    return handleError(error, 'Backups List');
  }
}

// Trigger a backup (metadata record — full snapshot requires external storage)
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);

    const backupId = `backup-${Date.now()}`;
    const details = {
      backupId,
      type: body.type || 'full',
      tables: body.tables || ['users', 'products', 'orders', 'categories', 'posts'],
      size: body.size || 'N/A',
      completedAt: new Date().toISOString(),
    };

    await db.auditLog.create({
      data: {
        action: 'IMPORT', entity: 'Backup', entityId: backupId, details: details as any,
        userId: session?.user?.id, adminName: session?.user?.name || session?.user?.email, ipAddress: ip,
      },
    });

    await logAudit('EXPORT', 'Backup', backupId, details, session, ip);
    return NextResponse.json({ success: true, backupId, details }, { status: 201 });
  } catch (error) {
    return handleError(error, 'Backup Create');
  }
}