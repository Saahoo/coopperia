import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// List notifications for the member
export async function GET(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const unreadOnly = searchParams.get('unread') === 'true';

    const where: any = { userId: session!.user.id };
    if (type && type !== 'all') where.type = type;
    if (unreadOnly) where.read = false;

    const notifications = await db.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    const unreadCount = await db.notification.count({ where: { userId: session!.user.id, read: false } });
    return NextResponse.json({ notifications, unreadCount });
  } catch {
    return NextResponse.json({ error: 'Failed to load notifications' }, { status: 500 });
  }
}

// Mark a notification as read, or mark all as read
export async function PATCH(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const body = await request.json();

    if (body.markAll) {
      await db.notification.updateMany({ where: { userId: session!.user.id, read: false }, data: { read: true } });
      return NextResponse.json({ success: true });
    }

    if (body.id) {
      await db.notification.updateMany({ where: { id: body.id, userId: session!.user.id }, data: { read: true } });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
  }
}