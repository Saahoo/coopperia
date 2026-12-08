import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// List addresses
export async function GET() {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const addresses = await db.address.findMany({
      where: { userId: session!.user.id },
      orderBy: { isDefault: 'desc' },
    });
    return NextResponse.json({ addresses });
  } catch {
    return NextResponse.json({ error: 'Failed to load addresses' }, { status: 500 });
  }
}

// Create an address
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const body = await request.json();

    const { isDefault, ...rest } = body;
    if (!rest.name || !rest.street || !rest.city || !rest.postalCode) {
      return NextResponse.json({ error: 'Name, street, city and postal code are required' }, { status: 400 });
    }

    // If default, unset others first
    if (isDefault) {
      await db.address.updateMany({ where: { userId: session!.user.id }, data: { isDefault: false } });
    }

    const address = await db.address.create({
      data: {
        userId: session!.user.id,
        name: rest.name,
        street: rest.street,
        city: rest.city,
        state: rest.state || null,
        postalCode: rest.postalCode,
        country: rest.country || 'Turkey',
        phone: rest.phone || null,
        isDefault: !!isDefault,
      },
    });
    return NextResponse.json({ address }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to save address' }, { status: 500 });
  }
}