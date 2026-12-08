import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

const STATUS_VALUES = [
  'PENDING', 'PROCESSING', 'SHIPPED', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED', 'REFUNDED',
];

export async function GET(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search')?.trim();
    const sort = searchParams.get('sort') || 'newest';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');

    const where: any = { userId: session!.user.id };
    if (status && status !== 'all') where.status = status;
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any =
      sort === 'oldest' ? { createdAt: 'asc' }
      : sort === 'highest' ? { total: 'desc' }
      : sort === 'lowest' ? { total: 'asc' }
      : { createdAt: 'desc' };

    const [orders, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          items: {
            include: { product: { select: { name: true, images: true, slug: true } } },
          },
        },
      }),
      db.order.count({ where }),
    ]);

    return NextResponse.json({
      orders: orders.map(o => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        paymentStatus: o.paymentStatus,
        total: Number(o.total),
        currency: o.currency,
        createdAt: o.createdAt,
        itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
        thumbnail: o.items[0]?.product?.images?.[0] ?? null,
        items: o.items.map(i => ({
          id: i.id,
          productId: i.productId,
          name: (i.productSnapshot as any)?.name ?? i.product?.name ?? '',
          image: (i.productSnapshot as any)?.images?.[0] ?? i.product?.images?.[0] ?? null,
          quantity: i.quantity,
          price: Number(i.price),
          total: Number(i.total),
        })),
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load orders' }, { status: 500 });
  }
}