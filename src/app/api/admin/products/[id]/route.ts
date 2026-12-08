import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError, jsonError, getClientIp } from '@/lib/admin-auth';
import { AuditAction } from '@prisma/client';

async function logAudit(action: AuditAction, entity: string, entityId: string | null, details: unknown, session: any, ip: string) {
  try {
    await db.auditLog.create({
      data: {
        action, entity, entityId: entityId || undefined, details: details as any,
        userId: session?.user?.id,
        adminName: session?.user?.name || session?.user?.email,
        ipAddress: ip,
      },
    });
  } catch (e) {
    console.error('Audit log failed:', e);
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const product = await db.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) return jsonError('Product not found', 404);
    return NextResponse.json({ product });
  } catch (error) {
    return handleError(error, 'Product Detail');
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const body = await request.json();
    const ip = getClientIp(request);

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) return jsonError('Product not found', 404);

    const product = await db.product.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.slug !== undefined && { slug: body.slug }),
        ...(body.sku !== undefined && { sku: body.sku }),
        ...(body.price !== undefined && { price: body.price }),
        ...(body.originalPrice !== undefined && { originalPrice: body.originalPrice }),
        ...(body.shortDesc !== undefined && { shortDesc: body.shortDesc }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.stock !== undefined && { stock: body.stock }),
        ...(body.weight !== undefined && { weight: body.weight }),
        ...(body.dimensions !== undefined && { dimensions: body.dimensions }),
        ...(body.materials !== undefined && { materials: body.materials }),
        ...(body.careInstructions !== undefined && { careInstructions: body.careInstructions }),
        ...(body.images !== undefined && { images: body.images }),
        ...(body.isActive !== undefined && { isActive: body.isActive }),
        ...(body.isFeatured !== undefined && { isFeatured: body.isFeatured }),
        ...(body.categoryId !== undefined && { categoryId: body.categoryId }),
      },
      include: { category: true },
    });

    await logAudit('UPDATE', 'Product', id, { changes: body }, session, ip);
    return NextResponse.json({ product });
  } catch (error) {
    return handleError(error, 'Product Update');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const ip = getClientIp(request);

    const product = await db.product.findUnique({ where: { id } });
    if (!product) return jsonError('Product not found', 404);

    await db.product.delete({ where: { id } });
    await logAudit('DELETE', 'Product', id, { name: product.name, sku: product.sku }, session, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Product Delete');
  }
}