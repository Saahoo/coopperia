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

export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const lowStock = searchParams.get('lowStock') === 'true';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (lowStock) where.stock = { lt: 5 };
    if (searchParams.get('category')) where.categoryId = searchParams.get('category');
    if (searchParams.get('status') === 'active') where.isActive = true;

    const [products, total] = await Promise.all([
      db.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { category: true },
      }),
      db.product.count({ where }),
    ]);

    return NextResponse.json({
      products: products.map((p) => ({
        ...p,
        // Prisma Decimal serializes to a string in JSON; expose a number so
        // clients can use .toFixed()/numeric math on price & originalPrice.
        price: Number(p.price),
        originalPrice: p.originalPrice != null ? Number(p.originalPrice) : null,
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    return handleError(error, 'Products List');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    if (!Array.isArray(body.images) || body.images.length === 0) return jsonError('At least one image is required');
    const ip = getClientIp(request);

    if (!body.name || !body.slug || !body.sku) return jsonError('name, slug and sku are required');

    const product = await db.product.create({
      data: {
        name: body.name,
        slug: body.slug,
        sku: body.sku,
        price: body.price || 0,
        originalPrice: body.originalPrice || null,
        shortDesc: body.shortDesc || null,
        description: body.description || null,
        stock: body.stock ?? 0,
        weight: body.weight || null,
        dimensions: body.dimensions || null,
        materials: body.materials || null,
        careInstructions: body.careInstructions || null,
        images: body.images || [],
        isActive: body.isActive ?? true,
        isFeatured: body.isFeatured ?? false,
        categoryId: body.categoryId,
      },
      include: { category: true },
    });

    await logAudit('CREATE', 'Product', product.id, { name: product.name, sku: product.sku }, session, ip);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return handleError(error, 'Product Create');
  }
}