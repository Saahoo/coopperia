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
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = {};
    if (status && status !== 'all') where.status = status;

    const [posts, total] = await Promise.all([
      db.post.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { author: { select: { name: true, email: true } } },
      }),
      db.post.count({ where }),
    ]);

    return NextResponse.json({ posts, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    return handleError(error, 'Posts List');
  }
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const ip = getClientIp(request);
    if (!body.titleEn || !body.slugEn) return jsonError('titleEn and slugEn are required');

    const post = await db.post.create({
      data: {
        titleEn: body.titleEn,
        titleTr: body.titleTr || body.titleEn,
        slugEn: body.slugEn,
        slugTr: body.slugTr || body.slugEn,
        excerptEn: body.excerptEn || null,
        excerptTr: body.excerptTr || null,
        bodyEn: body.bodyEn || null,
        bodyTr: body.bodyTr || null,
        featuredImage: body.featuredImage || null,
        status: body.status || 'DRAFT',
        authorId: session.user.id,
      },
    });

    await logAudit('CREATE', 'Post', post.id, { slugEn: post.slugEn }, session, ip);
    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    return handleError(error, 'Post Create');
  }
}