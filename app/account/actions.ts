'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isTopupEnabled } from '@/lib/features';

/** Tạo đơn nạp. Mọi kiểm tra số tiền và giới hạn nằm trong RPC create_topup_order. */
export async function startTopup(formData: FormData) {
  if (!isTopupEnabled()) redirect('/account');

  const raw = formData.get('amount');
  const amount = typeof raw === 'string' && /^\d{1,9}$/.test(raw) ? Number(raw) : NaN;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/auth/google?next=/account');

  const { error } = await supabase.rpc('create_topup_order', { p_amount_vnd: amount });

  revalidatePath('/account');
  if (error) {
    const code = error.message.includes('too_many_orders') ? 'too_many' : 'invalid';
    redirect(`/account?topup_error=${code}`);
  }
  redirect('/account');
}

/**
 * Xóa tài khoản. Yêu cầu nhập đúng email và tick xác nhận (chống bấm nhầm và CSRF).
 * Thứ tự: RPC ẩn danh hóa dữ liệu (kiểm tra số dư) → xóa người dùng Auth → đăng xuất.
 */
export async function deleteMyAccount(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/auth/google?next=/account');

  const typed = String(formData.get('confirm_email') ?? '').trim().toLowerCase();
  const ack = formData.get('ack') === 'on';
  if (!ack || !user.email || typed !== user.email.toLowerCase()) {
    redirect('/account?delete_error=confirm');
  }

  const { error } = await supabase.rpc('delete_my_account');
  if (error) {
    const code = error.message.includes('balance_not_zero') ? 'balance' : 'failed';
    redirect(`/account?delete_error=${code}`);
  }

  try {
    const admin = createAdminClient();
    const { error: authError } = await admin.auth.admin.deleteUser(user.id);
    if (authError) console.error('auth user deletion failed');
  } catch {
    console.error('auth user deletion failed: admin client unavailable');
  }

  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/?account=deleted');
}
