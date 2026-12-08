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

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    const users = await db.user.findMany({
      select: { id: true, email: true, name: true, role: true, twoFactorEnabled: true, emailVerified: true, createdAt: true, _count: { select: { auditLogs: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ users });
  } catch (error) {
    return handleError(error, 'Admin Users List');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;
    // Only super admins can create other admins
    if (session?.user?.role !== 'ADMIN' && session?.user?.role !== 'super_admin') {
      return jsonError('Super admin only', 403);
    }

    const body = await request.json();
    const ip = getClientIp(request);

    if (!body.email || !body.password) return jsonError('email and password are required');

    const existing = await db.user.findUnique({ where: { email: body.email } });
    if (existing) return jsonError('User with this email already exists', 409);

    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = await db.user.create({
      data: {
        email: body.email,
        name: body.name,
        passwordHash,
        role: body.role === 'ADMIN' ? 'ADMIN' : 'USER',
        twoFactorEnabled: body.twoFactorEnabled || false,
      },
    });

    await logAudit('CREATE', 'User', user.id, { email: user.email, role: user.role }, session, ip);
    return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } }, { status: 201 });
  } catch (error) {
    return handleError(error, 'Admin User Create');
  }
}