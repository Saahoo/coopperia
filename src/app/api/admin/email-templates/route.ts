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

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    // Templates are managed as defaults in the UI; no separate storage model exists.
    return NextResponse.json({ templates: null, note: 'Using built-in templates' });
  } catch (error) {
    return handleError(error, 'Email Templates List');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);

    if (!body.id) return jsonError('template id is required');

    await logAudit('UPDATE', 'EmailTemplate', body.id, { subject: body.subject, action: body.action || 'update' }, session, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Email Template Save');
  }
}