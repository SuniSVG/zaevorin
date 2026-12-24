import type { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { requireSupabaseEnv } from './env';

/**
 * Client cho Route Handler và middleware. Cookie được ghi thẳng vào `response`
 * để không bị mất khi trả về NextResponse.redirect(...).
 */
export function createRequestClient(request: NextRequest, response: NextResponse) {
  const env = requireSupabaseEnv();
  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });
}
