import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      todayOrders,
      weekOrders,
      monthOrders,
      allOrders,
      todayRevenue,
      weekRevenue,
      monthRevenue,
      allRevenue,
      newUsersThisWeek,
      newSubscribers,
      lowStockProducts,
      outOfStockProducts,
      totalProducts,
      totalUsers,
      recentOrders,
      recentUsers,
      statusCounts,
      salesByDay,
      topProducts,
    ] = await Promise.all([
      db.order.count({ where: { createdAt: { gte: startOfDay } } }),
      db.order.count({ where: { createdAt: { gte: startOfWeek } } }),
      db.order.count({ where: { createdAt: { gte: startOfMonth } } }),
      db.order.count(),
      db.order.aggregate({ where: { createdAt: { gte: startOfDay } }, _sum: { total: true } }),
      db.order.aggregate({ where: { createdAt: { gte: startOfWeek } }, _sum: { total: true } }),
      db.order.aggregate({ where: { createdAt: { gte: startOfMonth } }, _sum: { total: true } }),
      db.order.aggregate({ _sum: { total: true } }),
      db.user.count({ where: { createdAt: { gte: startOfWeek } } }),
      db.newsletterSubscription.count({ where: { isActive: true, createdAt: { gte: startOfWeek } } }),
      db.product.count({ where: { stock: { gt: 0, lt: 5 } } }),
      db.product.count({ where: { stock: 0 } }),
      db.product.count(),
      db.user.count({ where: { role: 'USER' } }),
      db.order.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      db.user.findMany({ orderBy: { createdAt: 'desc' }, take: 5, where: { role: 'USER' } }),
      db.order.groupBy({ by: ['status'], _count: { _all: true } }),
      db.order.findMany({
        where: { createdAt: { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } },
        select: { total: true, status: true, createdAt: true },
        orderBy: { createdAt: 'asc' },
      }),
      db.orderItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

    // Build 7-day sales trend
    const trendMap: Record<string, { sales: number; orders: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      trendMap[d.toISOString().split('T')[0]] = { sales: 0, orders: 0 };
    }
    for (const order of salesByDay) {
      const day = new Date(order.createdAt).toISOString().split('T')[0];
      if (trendMap[day]) {
        trendMap[day].sales += Number(order.total);
        trendMap[day].orders += 1;
      }
    }
    const salesTrend = Object.entries(trendMap).map(([day, v]) => ({
      day: new Date(day + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
      sales: v.sales,
      orders: v.orders,
    }));

    const statusBreakdown = statusCounts.map((s) => ({
      name: s.status,
      value: s._count._all,
    }));

    const productNames = new Map(
      (await db.product.findMany({ select: { id: true, name: true } })).map((p) => [p.id, p.name])
    );
    const top = topProducts.map((tp) => ({
      name: productNames.get(tp.productId) || 'Unknown',
      sales: tp._sum.quantity || 0,
    }));

    return NextResponse.json({
      todaySales: Number(todayRevenue._sum.total || 0),
      weekSales: Number(weekRevenue._sum.total || 0),
      monthSales: Number(monthRevenue._sum.total || 0),
      allTimeSales: Number(allRevenue._sum.total || 0),
      todayOrders,
      weekOrders,
      monthOrders,
      totalOrders: allOrders,
      totalRevenue: Number(allRevenue._sum.total || 0),
      newCustomers: newUsersThisWeek,
      newSubscribers,
      lowStock: lowStockProducts,
      outOfStock: outOfStockProducts,
      totalProducts,
      totalUsers,
      recentUsers: recentUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        createdAt: u.createdAt,
      })),
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        total: o.total,
        email: o.email,
        createdAt: o.createdAt,
      })),
      salesTrend,
      statusBreakdown,
      topProducts: top,
    });
  } catch (error) {
    return handleError(error, 'Dashboard');
  }
}