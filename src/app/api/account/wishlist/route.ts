import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// List wishlist
export async function GET() {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const items = await db.wishlistItem.findMany({
      where: { userId: session!.user.id },
      orderBy: { createdAt: 'desc' },
      include: { product: { select: { id: true, name: true, slug: true, price: true, images: true, isActive: true } } },
    });
    return NextResponse.json({
      items: items.map(i => ({
        id: i.id,
        productId: i.productId,
        addedAt: i.createdAt,
        product: i.product ? {
          id: i.product.id,
          name: i.product.name,
          slug: i.product.slug,
          price: Number(i.product.price),
          images: i.product.images,
          isActive: i.product.isActive,
        } : null,
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load wishlist' }, { status: 500 });
  }
}

// Add to wishlist
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const body = await request.json();
    if (!body.productId) return NextResponse.json({ error: 'productId is required' }, { status: 400 });

    const item = await db.wishlistItem.upsert({
      where: { userId_productId: { userId: session!.user.id, productId: body.productId } },
      create: { userId: session!.user.id, productId: body.productId },
      update: {},
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to add to wishlist' }, { status: 500 });
  }
}