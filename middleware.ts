import { NextRequest, NextResponse } from 'next/server';
import { refreshSession } from '@/lib/supabase/middleware';

/** Các đường dẫn cần biết người dùng: làm mới token trước khi tới handler. */
function needsSession(pathname: string): boolean {
  return (
    pathname.startsWith('/account') ||
    pathname.startsWith('/api/account/') ||
    pathname.startsWith('/auth/') ||
    pathname === '/api/me' ||
    pathname.startsWith('/api/tools/')
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestHeaders = new Headers(request.headers);

  if (pathname === '/vi' || pathname.startsWith('/vi/')) {
    requestHeaders.set('x-ravishton-locale', 'vi');
  } else if (pathname === '/en' || pathname.startsWith('/en/')) {
    requestHeaders.set('x-ravishton-locale', 'en');
  } else if (pathname === '/zh' || pathname.startsWith('/zh/')) {
    requestHeaders.set('x-ravishton-locale', 'zh');
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (needsSession(pathname)) {
    try {
      await refreshSession(request, response);
    } catch {
      // Lỗi xác thực không được làm sập trang công khai; handler sẽ tự kiểm tra lại.
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/',
    '/vi',
    '/en',
    '/zh',
    '/vi/:path*',
    '/en/:path*',
    '/zh/:path*',
    '/account/:path*',
    '/auth/:path*',
    '/api/me',
    '/api/account/:path*',
    '/api/tools/:path*',
  ],
};
