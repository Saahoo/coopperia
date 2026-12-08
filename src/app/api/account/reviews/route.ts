import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// List my reviews
export async function GET() {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const reviews = await db.review.findMany({
      where: { userId: session!.user.id },
      orderBy: { createdAt: 'desc' },
      include: { product: { select: { id: true, name: true, slug: true, images: true } } },
    });
    return NextResponse.json({
      reviews: reviews.map(r => ({
        id: r.id,
        productId: r.productId,
        orderId: r.orderId,
        rating: r.rating,
        title: r.title,
        body: r.body,
        images: r.images,
        isPublished: r.isPublished,
        createdAt: r.createdAt,
        product: r.product ? { id: r.product.id, name: r.product.name, slug: r.product.slug, images: r.product.images } : null,
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load reviews' }, { status: 500 });
  }
}

// Create a review
export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const body = await request.json();

    if (!body.productId || !body.rating) {
      return NextResponse.json({ error: 'productId and rating are required' }, { status: 400 });
    }
    const rating = parseInt(body.rating);
    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be 1-5' }, { status: 400 });
    }

    // Verify the user actually purchased this product (delivered order) if orderId provided
    if (body.orderId) {
      const order = await db.order.findFirst({
        where: { id: body.orderId, userId: session!.user.id, status: 'DELIVERED', items: { some: { productId: body.productId } } },
      });
      if (!order) return NextResponse.json({ error: 'You can only review delivered products you purchased' }, { status: 400 });
    }

    const review = await db.review.create({
      data: {
        userId: session!.user.id,
        productId: body.productId,
        orderId: body.orderId || null,
        rating,
        title: body.title || null,
        body: body.body || null,
        images: body.images || [],
      },
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 });
  }
}