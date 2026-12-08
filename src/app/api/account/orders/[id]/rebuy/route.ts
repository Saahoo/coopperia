import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// Buy again: re-add order items to the user's cart
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { id } = await params;

    const order = await db.order.findUnique({
      where: { id, userId: session!.user.id },
      include: { items: true },
    });
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

    let cart = await db.cart.findUnique({
      where: { userId: session!.user.id },
      include: { items: true },
    });
    if (!cart) {
      cart = await db.cart.create({ data: { userId: session!.user.id }, include: { items: true } });
    }
    const cartItems = cart!.items || [];

    let added = 0;
    for (const item of order.items) {
      const existing = cartItems.find(ci => ci.productId === item.productId);
      if (existing) {
        await db.cartItem.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + item.quantity },
        });
      } else {
        await db.cartItem.create({
          data: { cartId: cart!.id, productId: item.productId, quantity: item.quantity },
        });
      }
      added++;
    }

    return NextResponse.json({ success: true, added });
  } catch {
    return NextResponse.json({ error: 'Failed to add to cart' }, { status: 500 });
  }
}