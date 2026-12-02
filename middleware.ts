import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestHeaders = new Headers(request.headers);

  if (pathname === '/vi' || pathname.startsWith('/vi/')) {
    requestHeaders.set('x-ravishton-locale', 'vi');
  } else if (pathname === '/en' || pathname.startsWith('/en/')) {
    requestHeaders.set('x-ravishton-locale', 'en');
  } else if (pathname === '/zh' || pathname.startsWith('/zh/')) {
    requestHeaders.set('x-ravishton-locale', 'zh');
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/', '/vi', '/en', '/zh', '/vi/:path*', '/en/:path*', '/zh/:path*'],
};
