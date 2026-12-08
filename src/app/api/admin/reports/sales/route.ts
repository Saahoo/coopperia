import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAdmin, handleError } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '7';

    const daysMap: Record<string, number> = { '7': 7, '30': 30, '90': 90 };
    const days = daysMap[range] || 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const orders = await db.order.findMany({
      where: { createdAt: { gte: since } },
      select: { total: true, status: true, createdAt: true, items: true },
      orderBy: { createdAt: 'asc' },
    });

    // Build daily trend
    const dayMap: Record<string, { sales: number; orders: number }> = {};
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dayMap[d.toISOString().split('T')[0]] = { sales: 0, orders: 0 };
    }
    for (const o of orders) {
      const key = new Date(o.createdAt).toISOString().split('T')[0];
      if (dayMap[key]) {
        dayMap[key].sales += Number(o.total);
        dayMap[key].orders += 1;
      }
    }
    const trend = Object.entries(dayMap).map(([day, v]) => ({
      day: new Date(day + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      sales: v.sales,
      orders: v.orders,
    }));

    // Status breakdown
    const statusMap: Record<string, number> = {};
    for (const o of orders) statusMap[o.status] = (statusMap[o.status] || 0) + 1;
    const statusBreakdown = Object.entries(statusMap).map(([name, value]) => ({ name, value }));

    // Top products by quantity
    const productQty: Record<string, { name: string; qty: number }> = {};
    for (const o of orders) {
      for (const item of o.items) {
        const snap = item.productSnapshot as any;
        const name = snap?.name || `Product ${item.productId.slice(0, 8)}`;
        if (!productQty[item.productId]) productQty[item.productId] = { name, qty: 0 };
        productQty[item.productId].qty += item.quantity;
      }
    }
    const topProducts = Object.values(productQty)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 10)
      .map((p) => ({ name: p.name, sales: p.qty }));

    // Summary
    const summary = {
      totalSales: orders.reduce((s, o) => s + Number(o.total), 0),
      totalOrders: orders.length,
      averageOrder: orders.length ? orders.reduce((s, o) => s + Number(o.total), 0) / orders.length : 0,
      statusBreakdown,
    };

    return NextResponse.json({ trend, statusBreakdown, topProducts, summary });
  } catch (error) {
    return handleError(error, 'Sales Report');
  }
}