import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError } from '@/lib/admin-auth';

// Customer analytics report
export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'customers';
    const days = parseInt(searchParams.get('days') || '30');
    const since = new Date(Date.now() - days * 86400000);

    if (type === 'customers') {
      const totalCustomers = await db.user.count();
      const newCustomers = await db.user.count({ where: { createdAt: { gte: since } } });
      const firstTimeBuyers = await db.order.findMany({
        where: { createdAt: { gte: since } },
        distinct: ['userId'],
        select: { userId: true, total: true },
        orderBy: { createdAt: 'asc' },
      });
      const topSpenders = await db.order.groupBy({
        by: ['userId'],
        where: { createdAt: { gte: since } },
        _sum: { total: true },
        orderBy: { _sum: { total: 'desc' } },
        take: 10,
      });

      const orders = await db.order.findMany({
        where: { userId: { in: topSpenders.map(s => s.userId).filter((id): id is string => !!id) } },
        include: { user: { select: { name: true, email: true } } },
      });
      const byUser: Record<string, any> = {};
      orders.forEach(o => {
        if (!byUser[o.userId || 'unknown']) byUser[o.userId || 'unknown'] = { userId: o.userId, orders: 0, total: 0, user: o.user };
        byUser[o.userId || 'unknown'].orders++;
        byUser[o.userId || 'unknown'].total += Number(o.total);
      });

      return NextResponse.json({
        totalCustomers, newCustomers, firstTimeBuyers: firstTimeBuyers.length,
        topCustomers: Object.values(byUser).sort((a: any, b: any) => b.total - a.total).slice(0, 10),
      });
    }

    if (type === 'inventory') {
      const lowStock = await db.product.findMany({
        where: { stock: { lte: 5 } },
        select: { id: true, name: true, sku: true, stock: true, price: true, isActive: true },
        orderBy: { stock: 'asc' },
      });
      const totalProducts = await db.product.count();
      const outOfStock = await db.product.count({ where: { stock: 0 } });
      return NextResponse.json({ totalProducts, lowStock: lowStock.length, outOfStock, lowStockItems: lowStock.slice(0, 50) });
    }

    if (type === 'sales') {
      const orders = await db.order.findMany({
        where: { createdAt: { gte: since }, status: { not: 'CANCELLED' } },
        select: { total: true, createdAt: true, status: true, paymentStatus: true },
      });
      const totalRevenue = orders.reduce((s, o) => s + Number(o.total), 0);
      const ordersByStatus = orders.reduce((acc: any, o) => {
        acc[o.status] = (acc[o.status] || 0) + 1;
        return acc;
      }, {});
      const byDay: Record<string, number> = {};
      orders.forEach(o => {
        const day = o.createdAt.toISOString().split('T')[0];
        byDay[day] = (byDay[day] || 0) + Number(o.total);
      });
      return NextResponse.json({
        totalRevenue, orders: orders.length, averageOrder: orders.length ? totalRevenue / orders.length : 0,
        ordersByStatus, dailyRevenue: Object.entries(byDay).map(([date, value]) => ({ date, value })),
      });
    }

    return NextResponse.json({ error: 'Unknown report type' }, { status: 400 });
  } catch (error) {
    return handleError(error, 'Reports');
  }
}