-- =============================================================================
-- Ravishton: đăng ký/đăng nhập Google, ví nạp tiền, mở khóa công cụ trả phí.
--
-- Nguyên tắc bảo mật:
--   * RLS bật trên mọi bảng. Client (anon/authenticated) không được ghi trực tiếp
--     vào bất kỳ bảng nghiệp vụ nào.
--   * Số dư chỉ thay đổi qua hàm security definer (search_path rỗng, tên đầy đủ).
--   * Việc xác nhận nạp tiền chỉ chạy được bằng service_role (từ webhook server).
--   * URL của công cụ trả phí không nằm trong bảng đọc được từ client.
-- =============================================================================

-- ---------- Bảng ------------------------------------------------------------

create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text not null,
  full_name    text,
  avatar_url   text,
  balance_vnd  bigint not null default 0 check (balance_vnd >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.topup_orders (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  amount_vnd  bigint not null check (amount_vnd > 0),
  reference   text not null unique check (reference ~ '^RVT[0-9A-F]{10}$'),
  status      text not null default 'pending' check (status in ('pending', 'paid', 'expired')),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  paid_at     timestamptz
);
create index topup_orders_user_idx on public.topup_orders (user_id, created_at desc);
create index topup_orders_pending_idx on public.topup_orders (expires_at) where status = 'pending';

-- Mọi sự kiện webhook nhận được đều được ghi lại (kể cả không khớp) để đối soát.
create table public.payment_events (
  id                uuid primary key default gen_random_uuid(),
  provider_event_id text not null unique check (char_length(provider_event_id) between 1 and 128),
  reference         text,
  amount_vnd        bigint not null,
  outcome           text not null check (outcome in ('credited', 'unmatched', 'underpaid', 'late')),
  order_id          uuid references public.topup_orders(id) on delete set null,
  received_at       timestamptz not null default now()
);

create table public.ledger (
  id                bigint generated always as identity primary key,
  user_id           uuid not null references public.profiles(id) on delete cascade,
  amount_vnd        bigint not null check (amount_vnd <> 0),
  kind              text not null check (kind in ('topup', 'purchase', 'admin_adjust')),
  reference         text not null,
  balance_after_vnd bigint not null check (balance_after_vnd >= 0),
  created_at        timestamptz not null default now()
);
create index ledger_user_idx on public.ledger (user_id, created_at desc);

create table public.tool_pricing (
  tool_id    text primary key check (tool_id ~ '^[a-z0-9-]{1,64}$'),
  price_vnd  bigint not null check (price_vnd >= 0),
  active     boolean not null default true
);

-- URL thật của công cụ trả phí. Không có quyền đọc cho client.
create table public.tool_gated_urls (
  tool_id text primary key references public.tool_pricing(tool_id) on delete cascade,
  url     text not null check (url ~ '^https://')
);

create table public.user_unlocks (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  tool_id    text not null references public.tool_pricing(tool_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, tool_id)
);

create table public.audit_log (
  id         bigint generated always as identity primary key,
  user_id    uuid,
  action     text not null,
  detail     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------- Đăng ký chỉ qua Google -----------------------------------------

-- Chặn ở tầng DB: mọi tài khoản mới phải đến từ provider 'google'.
-- Kết hợp với việc tắt provider Email trên dashboard để đảm bảo chỉ có OAuth Google.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.raw_app_meta_data ->> 'provider', '') <> 'google' then
    raise exception 'Chỉ hỗ trợ đăng nhập bằng Google' using errcode = '42501';
  end if;

  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'full_name',
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Nạp tiền --------------------------------------------------------

-- Người dùng tạo đơn nạp. Trả về mã đối soát (nội dung chuyển khoản).
create or replace function public.create_topup_order(p_amount_vnd bigint)
returns table (order_id uuid, order_reference text, order_amount_vnd bigint, order_expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_ref text;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  if p_amount_vnd is null
     or p_amount_vnd < 10000
     or p_amount_vnd > 20000000
     or p_amount_vnd % 1000 <> 0 then
    raise exception 'invalid_amount' using errcode = '22023';
  end if;

  -- Đóng các đơn quá hạn của chính user.
  update public.topup_orders o
     set status = 'expired'
   where o.user_id = v_uid and o.status = 'pending' and o.expires_at <= now();

  -- Khóa dòng ví để việc đếm đơn không bị vượt giới hạn khi gửi đồng thời.
  perform 1 from public.profiles pr where pr.id = v_uid for update;

  -- Chống spam: tối đa 5 đơn đang chờ và 10 đơn tạo trong 1 giờ.
  if (select count(*) from public.topup_orders o
       where o.user_id = v_uid and o.status = 'pending') >= 5
     or (select count(*) from public.topup_orders o
       where o.user_id = v_uid and o.created_at > now() - interval '1 hour') >= 10 then
    raise exception 'too_many_orders' using errcode = '53400';
  end if;

  loop
    v_ref := 'RVT' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
    exit when not exists (select 1 from public.topup_orders o where o.reference = v_ref);
  end loop;

  return query
    insert into public.topup_orders (user_id, amount_vnd, reference, expires_at)
    values (v_uid, p_amount_vnd, v_ref, now() + interval '24 hours')
    returning topup_orders.id, topup_orders.reference, topup_orders.amount_vnd, topup_orders.expires_at;
end;
$$;

-- Chỉ gọi từ webhook server (service_role). Idempotent theo provider_event_id.
create or replace function public.confirm_topup(p_event_id text, p_content text, p_amount_vnd bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ref     text;
  v_order   public.topup_orders%rowtype;
  v_outcome text;
  v_balance bigint;
  v_order_id uuid;
begin
  if p_event_id is null or char_length(p_event_id) not between 1 and 128 then
    raise exception 'invalid_event' using errcode = '22023';
  end if;

  if exists (select 1 from public.payment_events e where e.provider_event_id = p_event_id) then
    return 'duplicate';
  end if;

  v_ref := (regexp_match(upper(coalesce(p_content, '')), 'RVT[0-9A-F]{10}'))[1];

  if v_ref is null then
    v_outcome := 'unmatched';
  else
    select * into v_order from public.topup_orders o where o.reference = v_ref for update;
    v_order_id := v_order.id;

    if not found then
      v_outcome := 'unmatched';
    elsif v_order.status = 'paid' then
      v_outcome := 'unmatched';          -- đã thanh toán rồi: cần đối soát thủ công
    elsif v_order.status = 'expired' or v_order.expires_at <= now() then
      update public.topup_orders set status = 'expired' where id = v_order.id;
      v_outcome := 'late';
    elsif p_amount_vnd < v_order.amount_vnd then
      v_outcome := 'underpaid';
    else
      update public.topup_orders set status = 'paid', paid_at = now() where id = v_order.id;

      update public.profiles
         set balance_vnd = balance_vnd + v_order.amount_vnd, updated_at = now()
       where id = v_order.user_id
      returning balance_vnd into v_balance;

      insert into public.ledger (user_id, amount_vnd, kind, reference, balance_after_vnd)
      values (v_order.user_id, v_order.amount_vnd, 'topup', v_order.reference, v_balance);

      v_outcome := 'credited';
    end if;
  end if;

  insert into public.payment_events (provider_event_id, reference, amount_vnd, outcome, order_id)
  values (p_event_id, v_ref, p_amount_vnd, v_outcome, v_order_id);

  insert into public.audit_log (user_id, action, detail)
  values (v_order.user_id, 'topup.' || v_outcome,
          jsonb_build_object('event', p_event_id, 'reference', v_ref, 'amount', p_amount_vnd));

  return v_outcome;
end;
$$;

-- ---------- Công cụ trả phí -------------------------------------------------

-- Trả về URL thật nếu user đã mở khóa hoặc vừa đủ tiền để mở khóa (trừ tiền một lần).
create or replace function public.unlock_tool(p_tool_id text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_url     text;
  v_price   bigint;
  v_active  boolean;
  v_balance bigint;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select g.url, p.price_vnd, p.active
    into v_url, v_price, v_active
    from public.tool_gated_urls g
    join public.tool_pricing p on p.tool_id = g.tool_id
   where g.tool_id = p_tool_id;

  if not found or not v_active then
    raise exception 'tool_not_found' using errcode = 'P0002';
  end if;

  -- Khóa dòng ví TRƯỚC khi kiểm tra đã mở khóa chưa. Nếu hai request đồng thời,
  -- request sau sẽ chờ, rồi thấy đã có user_unlocks và trả về mà không trừ tiền.
  select pr.balance_vnd into v_balance from public.profiles pr where pr.id = v_uid for update;

  -- Đã mở khóa trước đó: không trừ tiền lần nữa.
  if exists (select 1 from public.user_unlocks u where u.user_id = v_uid and u.tool_id = p_tool_id) then
    return v_url;
  end if;

  if v_price > 0 then
    if v_balance < v_price then
      raise exception 'insufficient_balance' using errcode = 'P0001';
    end if;

    update public.profiles
       set balance_vnd = balance_vnd - v_price, updated_at = now()
     where id = v_uid
    returning balance_vnd into v_balance;

    insert into public.ledger (user_id, amount_vnd, kind, reference, balance_after_vnd)
    values (v_uid, -v_price, 'purchase', p_tool_id, v_balance);
  end if;

  insert into public.user_unlocks (user_id, tool_id) values (v_uid, p_tool_id)
  on conflict do nothing;

  insert into public.audit_log (user_id, action, detail)
  values (v_uid, 'tool.unlock', jsonb_build_object('tool', p_tool_id, 'price', v_price));

  return v_url;
end;
$$;

-- ---------- Tổng hợp cho trang tài khoản ----------------------------------

create or replace function public.my_summary()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  return jsonb_build_object(
    'balance_vnd',     (select pr.balance_vnd from public.profiles pr where pr.id = v_uid),
    'total_topup_vnd', coalesce((select sum(l.amount_vnd) from public.ledger l
                                  where l.user_id = v_uid and l.kind = 'topup'), 0),
    'total_spent_vnd', coalesce((select -sum(l.amount_vnd) from public.ledger l
                                  where l.user_id = v_uid and l.kind = 'purchase'), 0),
    'unlocked_count',  (select count(*) from public.user_unlocks u where u.user_id = v_uid)
  );
end;
$$;

-- ---------- RLS -------------------------------------------------------------

alter table public.profiles         enable row level security;
alter table public.topup_orders     enable row level security;
alter table public.payment_events   enable row level security;
alter table public.ledger           enable row level security;
alter table public.tool_pricing     enable row level security;
alter table public.tool_gated_urls  enable row level security;
alter table public.user_unlocks     enable row level security;
alter table public.audit_log        enable row level security;

create policy profiles_select_own on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy topup_orders_select_own on public.topup_orders
  for select to authenticated using (user_id = (select auth.uid()));

create policy ledger_select_own on public.ledger
  for select to authenticated using (user_id = (select auth.uid()));

create policy user_unlocks_select_own on public.user_unlocks
  for select to authenticated using (user_id = (select auth.uid()));

create policy tool_pricing_public_read on public.tool_pricing
  for select to anon, authenticated using (active);

-- payment_events, tool_gated_urls, audit_log: không có policy => client không đọc được.

-- ---------- Grants (phòng thủ nhiều lớp, ngoài RLS) ------------------------

revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant select on public.tool_pricing to anon, authenticated;
grant select on public.profiles, public.topup_orders, public.ledger, public.user_unlocks to authenticated;
-- Chỉ cho sửa tên và ảnh đại diện; số dư và provider không sửa được từ client.
grant update (full_name, avatar_url) on public.profiles to authenticated;

grant execute on function public.create_topup_order(bigint) to authenticated;
grant execute on function public.unlock_tool(text) to authenticated;
grant execute on function public.my_summary() to authenticated;
grant execute on function public.confirm_topup(text, text, bigint) to service_role;
