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
    const category = await db.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) return jsonError('Category not found', 404);
    return NextResponse.json({ category });
  } catch (error) {
    return handleError(error, 'Category Detail');
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const body = await request.json();
    const ip = getClientIp(request);

    const existing = await db.category.findUnique({ where: { id } });
    if (!existing) return jsonError('Category not found', 404);

    const category = await db.category.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.slug !== undefined && { slug: body.slug }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.image !== undefined && { image: body.image }),
        ...(body.order !== undefined && { order: body.order }),
        ...(body.parentId !== undefined && { parentId: body.parentId }),
        ...(body.isActive !== undefined && { isActive: body.isActive }),
        ...(body.metaTitle !== undefined && { metaTitle: body.metaTitle }),
        ...(body.metaDescription !== undefined && { metaDescription: body.metaDescription }),
      },
    });

    await logAudit('UPDATE', 'Category', id, { changes: Object.keys(body) }, session, ip);
    return NextResponse.json({ category });
  } catch (error) {
    return handleError(error, 'Category Update');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const ip = getClientIp(request);

    const category = await db.category.findUnique({ where: { id } });
    if (!category) return jsonError('Category not found', 404);

    const productCount = await db.product.count({ where: { categoryId: id } });
    if (productCount > 0) {
      return jsonError(`Cannot delete category: ${productCount} product(s) assigned. Reassign them first.`, 400);
    }

    await db.category.delete({ where: { id } });
    await logAudit('DELETE', 'Category', id, { name: category.name }, session, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Category Delete');
  }
}