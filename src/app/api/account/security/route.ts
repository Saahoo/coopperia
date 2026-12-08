import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/account-auth';

// Get active sessions + login history for the member
export async function GET(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { searchParams } = new URL(request.url);
    const currentId = searchParams.get('currentId');

    const sessions = await db.loginSession.findMany({
      where: { userId: session!.user.id },
      orderBy: { lastActive: 'desc' },
      take: 50,
    });
    return NextResponse.json({
      sessions: sessions.map(s => ({
        id: s.id,
        device: s.device,
        ip: s.ip,
        userAgent: s.userAgent,
        current: currentId ? s.id === currentId : s.current,
        createdAt: s.createdAt,
        lastActive: s.lastActive,
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load sessions' }, { status: 500 });
  }
}

// Revoke a session (log out remotely)
export async function DELETE(request: NextRequest) {
  try {
    const { session, error } = await requireUser();
    if (error) return error;
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

    await db.loginSession.deleteMany({ where: { id, userId: session!.user.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to revoke session' }, { status: 500 });
  }
}