import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// Update my review
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;
    const body = await request.json();

    const existing = await db.review.findFirst({ where: { id, userId: session!.user.id } });
    if (!existing) return NextResponse.json({ error: 'Review not found' }, { status: 404 });

    const review = await db.review.update({
      where: { id },
      data: {
        ...(body.rating !== undefined && { rating: parseInt(body.rating) }),
        ...(body.title !== undefined && { title: body.title }),
        ...(body.body !== undefined && { body: body.body }),
        ...(body.images !== undefined && { images: body.images }),
      },
    });
    return NextResponse.json({ review });
  } catch {
    return NextResponse.json({ error: 'Failed to update review' }, { status: 500 });
  }
}

// Delete my review
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;

    await db.review.deleteMany({ where: { id, userId: session!.user.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
  }
}