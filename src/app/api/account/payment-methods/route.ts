import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// List payment methods (masked - never expose full card data)
export async function GET() {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const methods = await db.paymentMethod.findMany({
      where: { userId: session!.user.id },
      orderBy: { isDefault: 'desc', createdAt: 'desc' },
    });
    return NextResponse.json({
      methods: methods.map(m => ({
        id: m.id,
        provider: m.provider,
        type: m.type,
        brand: m.brand,
        last4: m.last4,
        expMonth: m.expMonth,
        expYear: m.expYear,
        isDefault: m.isDefault,
        // Never return the raw token to the client beyond a masked reference
        tokenRef: m.token ? 'tokenized' : null,
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load payment methods' }, { status: 500 });
  }
}

// Add a payment method (tokenized - client sends a token from Stripe/iYZico/PayTR, never PAN)
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const body = await request.json();

    if (!body.provider || !body.last4 || !body.token) {
      return NextResponse.json({ error: 'provider, last4 and a tokenized reference are required' }, { status: 400 });
    }

    // If setting default, unset others
    if (body.isDefault) {
      await db.paymentMethod.updateMany({ where: { userId: session!.user.id }, data: { isDefault: false } });
    }

    const method = await db.paymentMethod.create({
      data: {
        userId: session!.user.id,
        provider: body.provider,
        type: body.type || 'card',
        last4: body.last4,
        brand: body.brand || null,
        expMonth: body.expMonth ?? null,
        expYear: body.expYear ?? null,
        isDefault: !!body.isDefault,
        token: body.token, // stored token only, never raw card data
      },
    });
    return NextResponse.json({ method }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to save payment method' }, { status: 500 });
  }
}