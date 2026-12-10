import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Server-side email-verification / OAuth callback (mirrors bazaar's
 * `app/[lang]/auth/callback/route.ts`). Exchanges the Supabase `code` (PKCE)
 * or `token_hash`+`type` (OTP) for a session ON THE SERVER, marks the app's
 * custom Prisma user as verified, then redirects into the app.
 */
function safeNext(next: string | null, locale: string) {
  if (!next) return `/${locale}/account`;
  // Only allow relative, single-slash paths (prevent open redirect).
  if (!next.startsWith('/') || next.startsWith('//')) return `/${locale}/account`;
  return next;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') || 'signup';
  const next = searchParams.get('next');

  // Locale from the path: /{locale}/auth/callback
  const segs = request.nextUrl.pathname.split('/').filter(Boolean);
  const locale = segs[0] === 'tr' ? 'tr' : 'en';

  const supabase = await createSupabaseServerClient();
  let error: { message?: string } | null = null;

  if (code) {
    const { error: e } = await supabase.auth.exchangeCodeForSession(code);
    error = e;
  } else if (tokenHash) {
    const { error: e } = await supabase.auth.verifyOtp({
      type: type as any,
      token_hash: tokenHash,
    });
    error = e;
  } else {
    error = { message: 'missing_code' };
  }

  if (!error) {
    // Link the Supabase user to the app's Prisma row and mark it verified.
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const row =
          (await db.user.findUnique({ where: { supabaseId: user.id } })) ??
          (await db.user.findUnique({ where: { email: user.email } }));
        if (row && !row.emailVerified) {
          await db.user.update({ where: { id: row.id }, data: { emailVerified: new Date() } });
        }
      }
    } catch (e) {
      console.error('[auth/callback] mark verified failed', e);
    }
    return NextResponse.redirect(`${origin}${safeNext(next, locale)}`);
  }

  return NextResponse.redirect(`${origin}/${locale}/verify-email?error=invalid`);
}
