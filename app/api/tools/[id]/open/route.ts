import { NextRequest, NextResponse } from 'next/server';
import { createRequestClient } from '@/lib/supabase/route';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

const TOOL_ID = /^[a-z0-9-]{1,64}$/;

/**
 * Mở công cụ trả phí. URL thật chỉ được trả về sau khi RPC `unlock_tool`
 * xác nhận đăng nhập và quyền truy cập; trình duyệt không bao giờ thấy URL trước đó.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const siteUrl = getSiteUrl();

  if (!TOOL_ID.test(id) || !getSupabaseEnv()) {
    return new NextResponse('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }

  // Cookie làm mới token được gom vào `jar`, rồi chép sang response cuối cùng.
  const jar = NextResponse.next();
  const supabase = createRequestClient(request, jar);

  const finish = (target: string | URL, status = 302) => {
    const res = NextResponse.redirect(target, status);
    jar.cookies.getAll().forEach((cookie) => res.cookies.set(cookie));
    res.headers.set('Cache-Control', 'private, no-store');
    return res;
  };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    const next = encodeURIComponent(`/api/tools/${id}/open`);
    return finish(new URL(`/auth/google?next=${next}`, siteUrl));
  }

  const { data, error } = await supabase.rpc('unlock_tool', { p_tool_id: id });

  if (error) {
    const msg = error.message ?? '';
    if (msg.includes('insufficient_balance')) {
      return finish(new URL(`/account?need=${id}`, siteUrl));
    }
    if (msg.includes('tool_not_found')) {
      return new NextResponse('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    }
    if (msg.includes('not_authenticated')) {
      return finish(new URL(`/auth/google?next=${encodeURIComponent(`/api/tools/${id}/open`)}`, siteUrl));
    }
    // Không trả chi tiết lỗi nội bộ ra ngoài.
    console.error('unlock_tool failed', { tool: id, code: error.code });
    return finish(new URL('/account?error=tool', siteUrl));
  }

  if (typeof data !== 'string' || !data.startsWith('https://')) {
    console.error('unlock_tool returned invalid url', { tool: id });
    return new NextResponse('Server error', { status: 500, headers: { 'Cache-Control': 'no-store' } });
  }

  return finish(data);
}
