import createMiddleware from 'next-intl/middleware';
import routing from '@/next-intl.config';
import { updateSession } from '@/lib/supabase/middleware';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware(routing);

export async function proxy(req: NextRequest) {
  // Refresh the Supabase session (rotates the access token).
  const supabaseResponse = await updateSession(req);

  // Bare /admin is not locale-prefixed; send it to the localized admin panel.
  if (req.nextUrl.pathname === '/admin' || req.nextUrl.pathname.startsWith('/admin/')) {
    const locale = req.cookies.get('NEXT_LOCALE')?.value === 'tr' ? 'tr' : 'en';
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}${req.nextUrl.pathname}`;
    const redirect = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }

  const intlResponse = intlMiddleware(req);
  // Carry Supabase auth cookies onto the intl response.
  supabaseResponse.cookies.getAll().forEach((c) => intlResponse.cookies.set(c));
  return intlResponse;
}

export const config = {
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
