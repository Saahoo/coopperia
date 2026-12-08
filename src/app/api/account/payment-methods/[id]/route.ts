import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// Update a payment method (set default) or delete
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;
    const body = await request.json();

    const existing = await db.paymentMethod.findFirst({ where: { id, userId: session!.user.id } });
    if (!existing) return NextResponse.json({ error: 'Payment method not found' }, { status: 404 });

    if (body.isDefault) {
      await db.paymentMethod.updateMany({ where: { userId: session!.user.id, id: { not: id } }, data: { isDefault: false } });
    }

    const updated = await db.paymentMethod.update({ where: { id }, data: { isDefault: !!body.isDefault } });
    return NextResponse.json({ method: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update payment method' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;

    await db.paymentMethod.deleteMany({ where: { id, userId: session!.user.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete payment method' }, { status: 500 });
  }
}