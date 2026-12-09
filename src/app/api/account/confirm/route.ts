import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * POST /api/account/confirm
 * Called after the Supabase email-confirmation code/OTP has been exchanged for
 * a session. Marks the linked app user as verified.
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ success: false, error: 'unauthorized' }, { status: 401 });

    const row =
      (await db.user.findUnique({ where: { supabaseId: user.id } })) ??
      (await db.user.findUnique({ where: { email: user.email } }));
    if (!row) return NextResponse.json({ success: false, error: 'user_not_found' }, { status: 404 });

    if (!row.emailVerified) {
      await db.user.update({ where: { id: row.id }, data: { emailVerified: new Date() } });
    }
    return NextResponse.json({ success: true, verified: true });
  } catch (err) {
    console.error('[confirm]', err);
    return NextResponse.json({ success: false, error: 'server' }, { status: 500 });
  }
}