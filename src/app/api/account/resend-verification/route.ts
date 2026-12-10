import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkRateLimit, recordSend } from '@/lib/rate-limit';

/**
 * POST /api/account/resend-verification
 * Body: { email, locale? }. Resends the Supabase signup confirmation email
 * (built-in). Rate-limited; never reveals account state (anti-enumeration).
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body?.email || '').toLowerCase().trim();
    const locale = body?.locale === 'tr' ? 'tr' : 'en';

    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return NextResponse.json({ success: false, error: 'invalid_email' }, { status: 400 });
    }

    const rlKey = `verify:${email}`;
    const rl = checkRateLimit(rlKey);
    if (!rl.allowed) {
      return NextResponse.json(
        { success: false, error: 'rate_limited', retryAfterMs: rl.retryAfterMs },
        { status: 429 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;

    const { error } = await supabase
      .auth.resend({ type: 'signup', email, options: { emailRedirectTo: `${appUrl}/${locale}/auth/callback` } });
    if (error) return NextResponse.json({ success: false, error: 'Unable to send confirmation email' }, { status: error.status === 429 ? 429 : 503 });

    recordSend(rlKey);
    // Generic success (no account enumeration).
    return NextResponse.json({ success: true, retryAfterMs: 60_000 });
  } catch {
    return NextResponse.json({ success: false, error: 'server' }, { status: 500 });
  }
}