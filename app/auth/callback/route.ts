import { NextRequest, NextResponse } from 'next/server';
import { createRequestClient } from '@/lib/supabase/route';
import { safeNextPath } from '@/lib/safe-redirect';
import { getSiteUrl } from '@/lib/seo';
import { LEGAL_VERSION } from '@/lib/legal';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const siteUrl = getSiteUrl();
  const code = request.nextUrl.searchParams.get('code');
  const next = safeNextPath(request.nextUrl.searchParams.get('next'));

  const response = NextResponse.redirect(new URL('/account', siteUrl), 303);
  if (!code || code.length > 2048) {
    response.headers.set('location', new URL('/account?error=auth', siteUrl).toString());
    return response;
  }

  const supabase = createRequestClient(request, response);
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    response.headers.set('location', new URL('/account?error=auth', siteUrl).toString());
    return response;
  }

  // Phòng thủ thêm: chỉ chấp nhận phiên đến từ Google.
  if (data.user.app_metadata?.provider !== 'google') {
    await supabase.auth.signOut();
    response.headers.set('location', new URL('/account?error=provider', siteUrl).toString());
    return response;
  }

  // Ghi nhận đồng ý với phiên bản điều khoản hiện hành. Lỗi ở đây không chặn đăng nhập.
  const { error: consentError } = await supabase.rpc('record_terms_acceptance', {
    p_version: LEGAL_VERSION,
  });
  if (consentError) console.error('record_terms_acceptance failed', consentError.code);

  response.headers.set('location', new URL(next, siteUrl).toString());
  return response;
}
