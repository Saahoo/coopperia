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

export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const parent = searchParams.get('parent');
    const activeOnly = searchParams.get('activeOnly') === 'true';

    const where: any = {};
    if (parent !== null && parent !== 'all') where.parentId = parent === 'root' ? null : parent;
    if (activeOnly) where.isActive = true;

    const categories = await db.category.findMany({
      where,
      orderBy: { order: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    return handleError(error, 'Categories List');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);
    if (!body.name || !body.slug) return jsonError('name and slug are required');

    const count = await db.category.count();
    const category = await db.category.create({
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description || null,
        image: body.image || null,
        order: body.order ?? count,
        parentId: body.parentId || null,
        isActive: body.isActive ?? true,
        metaTitle: body.metaTitle || null,
        metaDescription: body.metaDescription || null,
      },
    });

    await logAudit('CREATE', 'Category', category.id, { name: category.name, slug: category.slug }, session, ip);
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return handleError(error, 'Category Create');
  }
}