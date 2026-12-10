import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError, jsonError, getClientIp } from '@/lib/admin-auth';
import { AuditAction } from '@prisma/client';
import { updateAppPassword } from '@/lib/supabase/provision';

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
    const customer = await db.user.findUnique({
      where: { id },
      include: {
        addresses: true,
        orders: {
          orderBy: { createdAt: 'desc' },
          include: { items: { include: { product: { select: { name: true, images: true } } } } },
        },
        subscriptions: true,
        newsletter: true,
      },
    });
    if (!customer) return jsonError('Customer not found', 404);
    return NextResponse.json({ customer });
  } catch (error) {
    return handleError(error, 'Customer Detail');
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const body = await request.json();
    const ip = getClientIp(request);

    const existing = await db.user.findUnique({ where: { id } });
    if (!existing) return jsonError('Customer not found', 404);

    const data: any = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.email !== undefined && body.email !== existing.email) return jsonError('Email changes must be confirmed through Supabase Auth');
    if (body.role !== undefined) data.role = body.role;
    if (body.image !== undefined) data.image = body.image;
    if (body.password) data.passwordHash = await updateAppPassword(existing, body.password);

    const user = await db.user.update({ where: { id }, data });
    await logAudit('UPDATE', 'Customer', id, { changes: Object.keys(body) }, session, ip);
    return NextResponse.json({ customer: user });
  } catch (error) {
    return handleError(error, 'Customer Update');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const ip = getClientIp(request);

    const customer = await db.user.findUnique({ where: { id } });
    if (!customer) return jsonError('Customer not found', 404);
    if (customer.role === 'ADMIN') return jsonError('Cannot delete an admin account', 400);

    await db.user.delete({ where: { id } });
    await logAudit('DELETE', 'Customer', id, { email: customer.email }, session, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Customer Delete');
  }
}