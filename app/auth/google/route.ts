import { NextRequest, NextResponse } from 'next/server';
import { createRequestClient } from '@/lib/supabase/route';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { safeNextPath } from '@/lib/safe-redirect';
import { getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

/** Bắt đầu đăng nhập Google (OAuth + PKCE). Đây là cách đăng nhập duy nhất. */
export async function GET(request: NextRequest) {
  const siteUrl = getSiteUrl();
  const next = safeNextPath(request.nextUrl.searchParams.get('next'));
  const response = NextResponse.redirect(new URL('/account?error=auth', siteUrl), 303);

  if (!getSupabaseEnv()) return response;

  const supabase = createRequestClient(request, response);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
      queryParams: { prompt: 'select_account' },
      skipBrowserRedirect: true,
    },
  });

  if (error || !data.url) return response;

  // Giữ cookie PKCE đã ghi vào `response`, chỉ đổi địa chỉ chuyển hướng sang Google.
  response.headers.set('location', data.url);
  return response;
}
