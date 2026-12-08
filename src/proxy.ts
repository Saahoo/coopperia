import createMiddleware from 'next-intl/middleware';
import routing from '@/next-intl.config';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware(routing);

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Bare /admin is not locale-prefixed; send it to the localized admin panel
  // so direct visits land on a working page.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const locale = req.cookies.get('NEXT_LOCALE')?.value === 'tr' ? 'tr' : 'en';
    const url = req.nextUrl.clone();
    url.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(url);
  }

  return intlMiddleware(req);
}

export const config = {
  matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
