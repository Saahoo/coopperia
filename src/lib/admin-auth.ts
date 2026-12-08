import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function requireAdmin(): Promise<{ session: any; error: NextResponse | null }> {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') {
    return {
      session: null,
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }
  return { session, error: null };
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return 'unknown';
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function handleError(error: unknown, context = 'Admin API') {
  console.error(`[${context}]`, error);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}