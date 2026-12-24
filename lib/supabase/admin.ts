import 'server-only';
import { createClient } from '@supabase/supabase-js';

/**
 * Client service_role: BYPASS RLS. Chỉ dùng trong webhook thanh toán.
 * Không bao giờ import file này từ Client Component (module 'server-only' sẽ báo lỗi build).
 */
export function createAdminClient() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error('Thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
