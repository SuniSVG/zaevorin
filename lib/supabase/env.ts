/**
 * Biến môi trường Supabase. Không dùng tiền tố NEXT_PUBLIC_: mọi truy cập Supabase
 * đều đi qua server (Route Handler, Server Component, Server Action, middleware),
 * nên không có khóa nào được đưa xuống trình duyệt.
 */
export interface SupabaseEnv {
  url: string;
  anonKey: string;
}

export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.SUPABASE_URL?.trim();
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  try {
    new URL(url);
  } catch {
    return null;
  }
  return { url, anonKey };
}

export function requireSupabaseEnv(): SupabaseEnv {
  const env = getSupabaseEnv();
  if (!env) {
    throw new Error('Supabase chưa được cấu hình (SUPABASE_URL / SUPABASE_ANON_KEY)');
  }
  return env;
}
