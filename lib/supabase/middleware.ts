import type { NextRequest, NextResponse } from 'next/server';
import { createRequestClient } from './route';
import { getSupabaseEnv } from './env';

/** Làm mới phiên đăng nhập (token) ở mỗi request cần biết người dùng. */
export async function refreshSession(request: NextRequest, response: NextResponse) {
  if (!getSupabaseEnv()) return;
  const supabase = createRequestClient(request, response);
  await supabase.auth.getUser();
}
