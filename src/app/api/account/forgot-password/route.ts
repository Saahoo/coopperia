import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkRateLimit, recordSend } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    const key = `reset:${email}`;
    if (!checkRateLimit(key).allowed) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 });
    recordSend(key);
    const locale = body.locale === 'tr' ? 'tr' : 'en';
    const origin = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
    const next = `/${locale}/account/reset-password`;
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/${locale}/auth/callback?next=${encodeURIComponent(next)}`,
    });
    if (error) return NextResponse.json({ error: 'Unable to send reset email. Please try again later.' }, { status: 503 });
    return NextResponse.json({ success: true, message: 'If that email exists, a reset link has been sent' });
  } catch {
    return NextResponse.json({ error: 'Password recovery is temporarily unavailable' }, { status: 503 });
  }
}
