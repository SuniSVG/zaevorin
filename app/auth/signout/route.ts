import { NextRequest, NextResponse } from 'next/server';
import { createRequestClient } from '@/lib/supabase/route';
import { getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

/** Chỉ nhận POST (form) để tránh bị đăng xuất bằng liên kết GET. */
export async function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/', getSiteUrl()), 303);
  const supabase = createRequestClient(request, response);
  await supabase.auth.signOut();
  return response;
}
