import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// Update an address
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;
    const body = await request.json();

    const existing = await db.address.findFirst({ where: { id, userId: session!.user.id } });
    if (!existing) return NextResponse.json({ error: 'Address not found' }, { status: 404 });

    if (body.isDefault) {
      await db.address.updateMany({ where: { userId: session!.user.id, id: { not: id } }, data: { isDefault: false } });
    }

    const { isDefault, ...rest } = body;
    const address = await db.address.update({
      where: { id },
      data: {
        ...(rest.name !== undefined && { name: rest.name }),
        ...(rest.street !== undefined && { street: rest.street }),
        ...(rest.city !== undefined && { city: rest.city }),
        ...(rest.state !== undefined && { state: rest.state }),
        ...(rest.postalCode !== undefined && { postalCode: rest.postalCode }),
        ...(rest.country !== undefined && { country: rest.country }),
        ...(rest.phone !== undefined && { phone: rest.phone }),
        isDefault: !!isDefault,
      },
    });
    return NextResponse.json({ address });
  } catch {
    return NextResponse.json({ error: 'Failed to update address' }, { status: 500 });
  }
}

// Delete an address
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;

    await db.address.deleteMany({ where: { id, userId: session!.user.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete address' }, { status: 500 });
  }
}