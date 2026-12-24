import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { detectRequestLocale } from '@/lib/geo';
import { getAllTools } from '@/lib/tools';
import { ACCOUNT_COPY, formatVnd, type AccountCopy } from '@/lib/account-i18n';
import type { Locale } from '@/lib/i18n';
import { isTopupEnabled } from '@/lib/features';
import { deleteMyAccount, startTopup } from './actions';

export const metadata: Metadata = {
  title: 'Tài khoản | Ravishton',
  robots: { index: false, follow: false },
};
export const dynamic = 'force-dynamic';

interface Summary {
  balance_vnd: number;
  total_topup_vnd: number;
  total_spent_vnd: number;
  unlocked_count: number;
}

interface PendingOrder {
  reference: string;
  amount_vnd: number;
  expires_at: string;
}

interface LedgerRow {
  amount_vnd: number;
  kind: 'topup' | 'purchase' | 'admin_adjust';
  reference: string;
  balance_after_vnd: number;
  created_at: string;
}

const KIND_LABEL = (c: AccountCopy): Record<LedgerRow['kind'], string> => ({
  topup: c.kindTopup,
  purchase: c.kindPurchase,
  admin_adjust: c.kindAdjust,
});

function formatDate(iso: string, locale: Locale) {
  const tag = locale === 'zh' ? 'zh-CN' : locale === 'en' ? 'en-US' : 'vi-VN';
  return new Date(iso).toLocaleString(tag, { dateStyle: 'short', timeStyle: 'short' });
}

function errorMessage(code: string | undefined, c: AccountCopy): string | null {
  if (code === 'auth') return c.errorAuth;
  if (code === 'tool') return c.errorTool;
  if (code === 'provider') return c.errorProvider;
  return null;
}

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ need?: string; error?: string; topup_error?: string; delete_error?: string }>;
}) {
  const { locale } = await detectRequestLocale();
  const c = ACCOUNT_COPY[locale];
  const params = await searchParams;

  if (!getSupabaseEnv()) {
    return <Shell c={c}><p className="text-neutral-600 dark:text-neutral-400">{c.notConfigured}</p></Shell>;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/auth/google?next=/account');

  const nowIso = new Date().toISOString();
  const [summaryRes, profileRes, ledgerRes, pendingRes, unlocksRes, pricesRes] = await Promise.all([
    supabase.rpc('my_summary'),
    supabase.from('profiles').select('full_name, email, avatar_url').eq('id', user.id).maybeSingle(),
    supabase
      .from('ledger')
      .select('amount_vnd, kind, reference, balance_after_vnd, created_at')
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('topup_orders')
      .select('reference, amount_vnd, expires_at')
      .eq('status', 'pending')
      .gt('expires_at', nowIso)
      .order('created_at', { ascending: false })
      .limit(1),
    supabase.from('user_unlocks').select('tool_id'),
    supabase.from('tool_pricing').select('tool_id, price_vnd').eq('active', true).order('price_vnd'),
  ]);

  const summary = (summaryRes.data ?? {
    balance_vnd: 0, total_topup_vnd: 0, total_spent_vnd: 0, unlocked_count: 0,
  }) as Summary;
  const profile = profileRes.data;
  const ledger = (ledgerRes.data ?? []) as LedgerRow[];
  const pending = (pendingRes.data?.[0] ?? null) as PendingOrder | null;
  const unlocked = new Set((unlocksRes.data ?? []).map((r) => r.tool_id as string));
  const prices = (pricesRes.data ?? []) as { tool_id: string; price_vnd: number }[];
  const names = new Map(getAllTools().map((t) => [t.id, t.name]));

  const topupOn = isTopupEnabled();
  const deleteError =
    params.delete_error === 'balance' ? c.deleteBalanceError
    : params.delete_error === 'confirm' ? c.deleteConfirmError
    : params.delete_error ? c.deleteError
    : null;
  const topupError = params.topup_error === 'too_many' ? c.topupTooMany : params.topup_error ? c.topupInvalid : null;
  const notice = errorMessage(params.error, c);
  const needed = params.need ? names.get(params.need) ?? params.need : null;

  const bank = {
    name: process.env.TOPUP_BANK_NAME ?? '',
    account: process.env.TOPUP_BANK_ACCOUNT ?? '',
    holder: process.env.TOPUP_BANK_HOLDER ?? '',
  };

  return (
    <Shell c={c}>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {profile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatar_url} alt="" width={40} height={40} referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full border border-neutral-200 dark:border-neutral-800" />
          ) : null}
          <div className="min-w-0">
            <p className="font-display text-lg font-semibold truncate">{profile?.full_name ?? profile?.email}</p>
            <p className="text-xs font-mono text-neutral-500 truncate">{profile?.email}</p>
          </div>
        </div>
        <form action="/auth/signout" method="post">
          <button type="submit" className="px-4 py-2 min-h-[40px] rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer">
            {c.signOut}
          </button>
        </form>
      </header>

      {notice && <Banner tone="error">{notice}</Banner>}
      {needed && <Banner tone="warn">{c.needTopup} <span className="font-semibold">({needed})</span></Banner>}

      <section className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label={c.balance} value={formatVnd(summary.balance_vnd, locale)} highlight />
        <Stat label={c.totalTopup} value={formatVnd(summary.total_topup_vnd, locale)} />
        <Stat label={c.totalSpent} value={formatVnd(summary.total_spent_vnd, locale)} />
        <Stat label={c.unlockedCount} value={String(summary.unlocked_count)} />
      </section>

      {topupOn && (
      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold">{c.topupTitle}</h2>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{c.topupDesc}</p>

        {topupError && <Banner tone="error">{topupError}</Banner>}

        {pending ? (
          <div className="mt-4 rounded-xl border border-neutral-200 dark:border-neutral-800 p-5 bg-white dark:bg-neutral-900">
            <p className="text-sm font-semibold">{c.pendingTitle}</p>
            <dl className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <Row label={c.bankName} value={bank.name} />
              <Row label={c.bankAccount} value={bank.account} mono />
              <Row label={c.bankHolder} value={bank.holder} />
              <Row label={c.transferAmount} value={formatVnd(pending.amount_vnd, locale)} />
              <Row label={c.memo} value={pending.reference} mono />
              <Row label={c.expiresAt} value={formatDate(pending.expires_at, locale)} />
            </dl>
            <p className="mt-3 text-xs text-neutral-500">{c.bankNote}</p>
          </div>
        ) : (
          <form action={startTopup} className="mt-4 flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-400">
              {c.amountLabel}
              <select name="amount" required defaultValue="100000"
                className="min-h-[40px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 text-sm text-neutral-900 dark:text-neutral-100">
                {[50000, 100000, 200000, 500000, 1000000].map((v) => (
                  <option key={v} value={v}>{formatVnd(v, locale)}</option>
                ))}
              </select>
            </label>
            <button type="submit" className="min-h-[40px] px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer">
              {c.topupButton}
            </button>
          </form>
        )}
      </section>
      )}

      <section className="mt-12">
        <h2 className="font-display text-xl font-semibold">{c.toolsTitle}</h2>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{c.toolsDesc}</p>
        <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">{c.freeNotice}</p>
        {prices.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500">{c.noTools}</p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-200 dark:divide-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
            {prices.map((p) => {
              const isOpen = unlocked.has(p.tool_id);
              return (
                <li key={p.tool_id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{names.get(p.tool_id) ?? p.tool_id}</p>
                    <p className="text-xs font-mono text-neutral-500">{p.price_vnd > 0 ? formatVnd(p.price_vnd, locale) : '—'}</p>
                  </div>
                  {isOpen ? (
                    <span className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-emerald-700 dark:text-emerald-400">{c.opened}</span>
                      <a href={`/api/tools/${p.tool_id}/open`} className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">{c.open}</a>
                    </span>
                  ) : (
                    <a href={`/api/tools/${p.tool_id}/open`} className="shrink-0 min-h-[36px] inline-flex items-center px-4 rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-semibold">
                      {c.unlock}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-xl font-semibold">{c.ledgerTitle}</h2>
        {ledger.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500">{c.noTransactions}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-neutral-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">{c.colTime}</th>
                  <th className="py-2 pr-4 font-medium">{c.colKind}</th>
                  <th className="py-2 pr-4 font-medium text-right">{c.colAmount}</th>
                  <th className="py-2 pr-4 font-medium text-right">{c.colBalance}</th>
                  <th className="py-2 font-medium">{c.colRef}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {ledger.map((row, i) => (
                  <tr key={`${row.created_at}-${i}`}>
                    <td className="py-2 pr-4 whitespace-nowrap text-neutral-600 dark:text-neutral-400">{formatDate(row.created_at, locale)}</td>
                    <td className="py-2 pr-4">{KIND_LABEL(c)[row.kind]}</td>
                    <td className={`py-2 pr-4 text-right font-mono tabular-nums ${row.amount_vnd > 0 ? 'text-emerald-700 dark:text-emerald-400' : ''}`}>
                      {row.amount_vnd > 0 ? '+' : ''}{formatVnd(row.amount_vnd, locale)}
                    </td>
                    <td className="py-2 pr-4 text-right font-mono tabular-nums">{formatVnd(row.balance_after_vnd, locale)}</td>
                    <td className="py-2 font-mono text-xs text-neutral-500">{row.reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-12 border-t border-neutral-200 dark:border-neutral-800 pt-10">
        <h2 className="font-display text-xl font-semibold">{c.dataTitle}</h2>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{c.dataDesc}</p>
        <a href="/api/account/export" className="mt-4 inline-flex min-h-[40px] items-center px-4 rounded-lg border border-neutral-200 dark:border-neutral-800 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800">
          {c.exportButton}
        </a>

        <div className="mt-10 rounded-xl border border-red-200 dark:border-red-900/60 p-5">
          <h3 className="font-semibold text-red-700 dark:text-red-400">{c.deleteTitle}</h3>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{c.deleteDesc}</p>
          {deleteError && <Banner tone="error">{deleteError}</Banner>}
          <form action={deleteMyAccount} className="mt-4 space-y-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-400">
              {c.deleteEmailLabel}
              <input type="email" name="confirm_email" required autoComplete="off"
                placeholder={user.email ?? ''}
                className="min-h-[40px] max-w-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 text-sm text-neutral-900 dark:text-neutral-100" />
            </label>
            <label className="flex items-start gap-2 text-sm text-neutral-700 dark:text-neutral-300">
              <input type="checkbox" name="ack" required className="mt-1" />
              <span>{c.deleteAck}</span>
            </label>
            <button type="submit" className="min-h-[40px] px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer">
              {c.deleteButton}
            </button>
          </form>
        </div>

        <p className="mt-8 text-xs text-neutral-500">
          <Link href="/terms" className="hover:underline">Điều khoản sử dụng</Link> ·{' '}
          <Link href="/privacy" className="hover:underline">Chính sách bảo mật</Link> ·{' '}
          <Link href="/security" className="hover:underline">An toàn thông tin</Link>
        </p>
      </section>
    </Shell>
  );
}

function Shell({ c, children }: { c: AccountCopy; children: React.ReactNode }) {
  return (
    <main className="max-w-[960px] mx-auto px-6 py-10">
      <nav className="text-xs font-mono text-neutral-500">
        <Link href="/" className="hover:text-blue-600">Ravishton</Link> / <span>{c.account}</span>
      </nav>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight">{c.title}</h1>
      <div className="mt-8">{children}</div>
    </main>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${highlight ? 'border-blue-600/40 bg-blue-50/60 dark:bg-blue-950/30' : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900'}`}>
      <p className="text-xs text-neutral-500">{label}</p>
      <p className="mt-1 font-mono text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-2">
      <dt className="text-neutral-500">{label}</dt>
      <dd className={`text-right ${mono ? 'font-mono' : ''} break-all`}>{value}</dd>
    </div>
  );
}

function Banner({ tone, children }: { tone: 'error' | 'warn'; children: React.ReactNode }) {
  const cls = tone === 'error'
    ? 'border-red-300 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
    : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300';
  return <div role="status" className={`mt-6 rounded-lg border px-4 py-3 text-sm ${cls}`}>{children}</div>;
}
