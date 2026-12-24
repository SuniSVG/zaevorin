import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseEnv } from '@/lib/supabase/env';

export const dynamic = 'force-dynamic';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

/** Thông tin tối thiểu cho thanh điều hướng. Không trả về số dư hay email. */
export async function GET() {
  if (!getSupabaseEnv()) {
    return NextResponse.json({ signedIn: false }, { headers: NO_STORE });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ signedIn: false }, { headers: NO_STORE });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, avatar_url')
    .eq('id', user.id)
    .maybeSingle();

  return NextResponse.json(
    {
      signedIn: true,
      name: profile?.full_name ?? null,
      avatarUrl: profile?.avatar_url ?? null,
    },
    { headers: NO_STORE },
  );
}
