import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseEnv } from '@/lib/supabase/env';

export const dynamic = 'force-dynamic';

/**
 * Quyền truy cập và sao chép dữ liệu cá nhân. Mọi truy vấn đi qua RLS,
 * nên chỉ trả về dữ liệu của chính người đang đăng nhập.
 */
export async function GET() {
  const headers = { 'Cache-Control': 'private, no-store' };
  if (!getSupabaseEnv()) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503, headers });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers });
  }

  const [profile, ledger, orders, unlocks] = await Promise.all([
    supabase.from('profiles').select('id, email, full_name, avatar_url, balance_vnd, created_at, terms_version, terms_accepted_at').maybeSingle(),
    supabase.from('ledger').select('amount_vnd, kind, reference, balance_after_vnd, created_at').order('created_at', { ascending: true }),
    supabase.from('topup_orders').select('reference, amount_vnd, status, created_at, expires_at, paid_at').order('created_at', { ascending: true }),
    supabase.from('user_unlocks').select('tool_id, created_at').order('created_at', { ascending: true }),
  ]);

  const failed = [profile.error, ledger.error, orders.error, unlocks.error].some(Boolean);
  if (failed) {
    console.error('account export failed');
    return NextResponse.json({ error: 'export_failed' }, { status: 500, headers });
  }

  const body = {
    exported_at: new Date().toISOString(),
    note: 'Dữ liệu cá nhân và lịch sử giao dịch của bạn tại Ravishton.',
    profile: profile.data,
    ledger: ledger.data,
    topup_orders: orders.data,
    unlocked_tools: unlocks.data,
  };

  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      ...headers,
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="ravishton-du-lieu-cua-toi.json"',
    },
  });
}
