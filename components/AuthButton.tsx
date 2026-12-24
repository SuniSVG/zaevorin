'use client';

import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/i18n';
import { ACCOUNT_COPY } from '@/lib/account-i18n';

type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | { status: 'signed-in'; name: string | null; avatarUrl: string | null };

/**
 * Nút đăng nhập/tài khoản trên header. Lấy trạng thái từ /api/me ở phía client,
 * nhờ vậy các trang công khai vẫn được prerender tĩnh.
 */
export default function AuthButton({ locale }: { locale: Locale }) {
  const c = ACCOUNT_COPY[locale];
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    fetch('/api/me', { cache: 'no-store', credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : { signedIn: false }))
      .then((data: { signedIn?: boolean; name?: string | null; avatarUrl?: string | null }) => {
        if (cancelled) return;
        setState(
          data.signedIn
            ? { status: 'signed-in', name: data.name ?? null, avatarUrl: data.avatarUrl ?? null }
            : { status: 'signed-out' },
        );
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'signed-out' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const base =
    'inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';

  if (state.status === 'loading') {
    return <span aria-hidden="true" className="inline-block h-10 w-24 rounded-lg bg-neutral-200/60 dark:bg-neutral-800/60 animate-pulse" />;
  }

  if (state.status === 'signed-out') {
    return (
      <a href="/auth/google?next=/account" className={`${base} bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:bg-neutral-800 dark:hover:bg-neutral-200`}>
        {c.signIn}
      </a>
    );
  }

  const initial = (state.name ?? '?').trim().charAt(0).toUpperCase();
  return (
    <a href="/account" className={`${base} border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800`}>
      {state.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={state.avatarUrl} alt="" width={20} height={20} referrerPolicy="no-referrer" className="w-5 h-5 rounded-full" />
      ) : (
        <span aria-hidden="true" className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center">{initial}</span>
      )}
      <span className="hidden sm:inline">{c.account}</span>
    </a>
  );
}
