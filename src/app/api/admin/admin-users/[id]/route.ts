import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError, jsonError, getClientIp } from '@/lib/admin-auth';
import { AuditAction, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

async function logAudit(action: AuditAction, entity: string, entityId: string | null, details: unknown, session: any, ip: string) {
  try {
    await db.auditLog.create({
      data: { action, entity, entityId: entityId || undefined, details: details as any,
        userId: session?.user?.id, adminName: session?.user?.name || session?.user?.email, ipAddress: ip },
    });
  } catch (e) { console.error('Audit log failed:', e); }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const body = await request.json();
    const ip = getClientIp(request);

    // Cannot edit self
    if (session?.user?.id === id) return jsonError('Cannot edit your own account', 400);

    const data: any = {};
    if (body.name) data.name = body.name;
    if (body.role && ['USER', 'ADMIN'].includes(body.role)) data.role = body.role as Role;
    if (body.twoFactorEnabled !== undefined) data.twoFactorEnabled = body.twoFactorEnabled;
    if (body.emailVerified !== undefined) data.emailVerified = body.emailVerified ? new Date() : null;
    if (body.password) data.passwordHash = await bcrypt.hash(body.password, 12);

    const user = await db.user.update({ where: { id }, data, select: { id: true, email: true, name: true, role: true, emailVerified: true } });
    await logAudit('UPDATE', 'User', id, { changes: data }, session, ip);
    return NextResponse.json({ user });
  } catch (error) {
    return handleError(error, 'Admin User Update');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    if (session?.user?.id === id) return jsonError('Cannot delete your own account', 400);

    await db.user.delete({ where: { id } });
    await logAudit('DELETE', 'User', id, {}, session, getClientIp(request));
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Admin User Delete');
  }
}