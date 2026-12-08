import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export type AccountSession = {
  user: { id: string; email: string; name: string | null; role: string };
};

/**
 * Returns the authenticated member session, or a 401 response.
 * Members have role USER or ADMIN (admins can also use their account).
 */
export async function requireUser(): Promise<{ session: AccountSession | null; error: NextResponse | null }> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      session: null,
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }
  return {
    session: {
      user: {
        id: session.user.id,
        email: session.user.email as string,
        name: ((session.user as any).name as string | null) ?? null,
        role: (session.user as any).role ?? 'USER',
      },
    },
    error: null,
  };
}