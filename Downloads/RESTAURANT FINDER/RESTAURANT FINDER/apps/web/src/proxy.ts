import { NextRequest, NextResponse } from 'next/server';

import { AUTH_COOKIE, verifyToken } from './lib/jwt';

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith('/admin') && !pathname.startsWith('/dashboard')) {
    return NextResponse.next();
  }

  const auth = await verifyToken(request.cookies.get(AUTH_COOKIE)?.value);

  if (!auth) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith('/admin') && auth.role !== 'admin') {
    return new NextResponse('Forbidden', { status: 403 });
  }

  if (pathname.startsWith('/dashboard') && auth.role !== 'restaurant') {
    return new NextResponse('Forbidden', { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*'],
};
