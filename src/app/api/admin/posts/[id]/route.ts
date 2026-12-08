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
    const post = await db.post.findUnique({ where: { id } });
    if (!post) return jsonError('Post not found', 404);
    return NextResponse.json({ post });
  } catch (error) {
    return handleError(error, 'Post Detail');
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const body = await request.json();
    const ip = getClientIp(request);

    const existing = await db.post.findUnique({ where: { id } });
    if (!existing) return jsonError('Post not found', 404);

    const post = await db.post.update({
      where: { id },
      data: {
        ...(body.titleEn !== undefined && { titleEn: body.titleEn }),
        ...(body.titleTr !== undefined && { titleTr: body.titleTr }),
        ...(body.slugEn !== undefined && { slugEn: body.slugEn }),
        ...(body.slugTr !== undefined && { slugTr: body.slugTr }),
        ...(body.excerptEn !== undefined && { excerptEn: body.excerptEn }),
        ...(body.excerptTr !== undefined && { excerptTr: body.excerptTr }),
        ...(body.bodyEn !== undefined && { bodyEn: body.bodyEn }),
        ...(body.bodyTr !== undefined && { bodyTr: body.bodyTr }),
        ...(body.featuredImage !== undefined && { featuredImage: body.featuredImage }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.publishedAt !== undefined && { publishedAt: body.publishedAt }),
      },
    });

    await logAudit('UPDATE', 'Post', id, { changes: Object.keys(body) }, session, ip);
    return NextResponse.json({ post });
  } catch (error) {
    return handleError(error, 'Post Update');
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const ip = getClientIp(request);

    const post = await db.post.findUnique({ where: { id } });
    if (!post) return jsonError('Post not found', 404);

    await db.post.delete({ where: { id } });
    await logAudit('DELETE', 'Post', id, { slugEn: post.slugEn }, session, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleError(error, 'Post Delete');
  }
}