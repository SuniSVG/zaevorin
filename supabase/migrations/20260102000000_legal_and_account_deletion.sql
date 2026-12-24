-- =============================================================================
-- Consent điều khoản, xóa tài khoản (ẩn danh hóa hồ sơ tài chính).
--
-- Lý do ẩn danh thay vì xóa: giao dịch nạp/chi là chứng từ kế toán phải lưu theo
-- pháp luật kế toán, nên dòng ledger/topup_orders được giữ lại nhưng user_id bị
-- đặt về NULL, không còn liên kết với danh tính.
-- =============================================================================

alter table public.profiles
  add column terms_version text,
  add column terms_accepted_at timestamptz;

alter table public.ledger alter column user_id drop not null;
alter table public.ledger drop constraint if exists ledger_user_id_fkey;
alter table public.ledger add constraint ledger_user_id_fkey
  foreign key (user_id) references public.profiles(id) on delete set null;

alter table public.topup_orders alter column user_id drop not null;
alter table public.topup_orders drop constraint if exists topup_orders_user_id_fkey;
alter table public.topup_orders add constraint topup_orders_user_id_fkey
  foreign key (user_id) references public.profiles(id) on delete set null;

-- Ghi nhận user đã đồng ý phiên bản điều khoản/chính sách hiện hành.
create or replace function public.record_terms_acceptance(p_version text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_version is null or p_version !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    raise exception 'invalid_version' using errcode = '22023';
  end if;

  update public.profiles
     set terms_version = p_version, terms_accepted_at = now(), updated_at = now()
   where id = v_uid and terms_version is distinct from p_version;
end;
$$;

-- Xóa tài khoản: chỉ khi số dư bằng 0 (tránh mất tiền của khách).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_balance bigint;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select pr.balance_vnd into v_balance from public.profiles pr where pr.id = v_uid for update;
  if not found then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;
  if v_balance <> 0 then
    raise exception 'balance_not_zero' using errcode = 'P0001';
  end if;

  delete from public.user_unlocks where user_id = v_uid;
  -- Tách danh tính khỏi chứng từ tài chính, giữ lại số liệu.
  update public.ledger set user_id = null where user_id = v_uid;
  update public.topup_orders set user_id = null where user_id = v_uid;
  delete from public.profiles where id = v_uid;

  -- Nhật ký không chứa danh tính.
  insert into public.audit_log (user_id, action, detail)
  values (null, 'account.deleted', '{}'::jsonb);
end;
$$;

revoke execute on function public.record_terms_acceptance(text) from public, anon;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.record_terms_acceptance(text) to authenticated;
grant execute on function public.delete_my_account() to authenticated;

-- Quyền cột: consent được ghi bằng hàm, client không tự sửa.
-- Xuất dữ liệu cá nhân: người dùng đọc được hồ sơ, giao dịch, đơn nạp, công cụ đã mở của chính mình qua RLS.
grant select on public.profiles, public.topup_orders, public.ledger, public.user_unlocks to authenticated;
