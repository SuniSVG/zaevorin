'use client';

import { ArrowUpRight } from 'lucide-react';
import type { Dictionary, Locale } from '@/lib/i18n';

interface FooterProps {
  dict: Dictionary;
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
}

const OSS_SLUGS = [
  { name: 'Arena Live', slug: 'arena-live' },
  { name: 'Comment Draw', slug: 'comment-draw' },
  { name: 'Đi Chùa Online', slug: 'di-chua-online' },
  { name: 'Racing Live', slug: 'tiktok-racing' },
  { name: 'DJ Bar', slug: 'dj-bar' },
];

const LEGAL_LINKS: Record<Locale, { href: string; label: string }[]> = {
  vi: [
    { href: '/terms', label: 'Điều khoản sử dụng' },
    { href: '/privacy', label: 'Chính sách bảo mật' },
    { href: '/security', label: 'An toàn thông tin' },
    { href: '/account', label: 'Tài khoản & dữ liệu' },
  ],
  en: [
    { href: '/terms', label: 'Terms of use' },
    { href: '/privacy', label: 'Privacy policy' },
    { href: '/security', label: 'Security' },
    { href: '/account', label: 'Account & data' },
  ],
  zh: [
    { href: '/terms', label: '使用条款' },
    { href: '/privacy', label: '隐私政策' },
    { href: '/security', label: '信息安全' },
    { href: '/account', label: '账户与数据' },
  ],
};

const CONSENT_NOTE: Record<Locale, string> = {
  vi: 'Bằng việc đăng nhập bằng Google, bạn đồng ý với Điều khoản sử dụng và Chính sách bảo mật của Ravishton.',
  en: 'By signing in with Google, you agree to the Terms of use and Privacy policy of Ravishton (the Vietnamese version is binding).',
  zh: '使用 Google 登录即表示您同意 Ravishton 的使用条款和隐私政策（以越南语版本为准）。',
};

const VENTURE_LINKS = [
  { name: 'Sonnestra', url: 'https://sonnestra.io.vn' },
  { name: 'TrafficGenX', url: 'https://trafficgenx.netlify.app' },
  { name: 'AI-LIVE', url: 'https://github.com/SuniSVG/AI-LIVE' },
];

export default function Footer({ dict, locale, onChangeLocale }: FooterProps) {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
      <div className="max-w-[1200px] mx-auto px-6 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-neutral-200 dark:border-neutral-800">
          {/* Column 1: Parent Brand & Locale Switcher */}
          <div className="md:col-span-6 flex flex-col justify-between gap-6">
            <div>
              <a
                href="#"
                className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-neutral-900 dark:text-neutral-100"
              >
                <img
                  src="/brand/ravishton-logo.png"
                  alt=""
                  aria-hidden="true"
                  width={36}
                  height={24}
                  className="h-6 w-auto shrink-0"
                />
                {dict.brand}
              </a>
              <p className="mt-2.5 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-md">
                {dict.footer.tagline}
              </p>
            </div>

            <div className="inline-flex items-center gap-3 font-mono text-xs">
              {(['vi', 'en', 'zh'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLocale(code)}
                  className={`transition-colors cursor-pointer ${
                    locale === code
                      ? 'text-blue-600 dark:text-blue-400 font-semibold underline underline-offset-4'
                      : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  {code === 'zh' ? '中文' : code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Column 2: Ecosystem Ventures */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              {dict.footer.ecosystemHeading}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              {VENTURE_LINKS.map((venture) => (
                <li key={venture.name}>
                  <a
                    href={venture.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                  >
                    <span>{venture.name}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400" aria-hidden="true" />
                  </a>
                </li>
              ))}
              {OSS_SLUGS.map((o) => (
                <li key={o.slug}>
                  <a
                    href={`/${locale}/tools/${o.slug}`}
                    className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                  >
                    {o.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Section Navigation */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              {dict.footer.navigationHeading}
            </h3>
            <nav aria-label="Footer Navigation" className="mt-4 flex flex-col gap-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              <a
                href="#pillars"
                className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                {dict.nav.pillars}
              </a>
              <a
                href="#tools"
                className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                {dict.nav.tools}
              </a>
              <a
                href="#github"
                className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                {dict.nav.github}
              </a>
              <a
                href="#company"
                className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                {dict.nav.company}
              </a>
            </nav>
          </div>
        </div>

        <div className="pt-8 flex flex-col gap-4 text-xs text-neutral-500 dark:text-neutral-400">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_LINKS[locale].map((item) => (
              <a key={item.href} href={item.href} className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors">
                {item.label}
              </a>
            ))}
          </nav>
          <p className="max-w-3xl leading-relaxed">{CONSENT_NOTE[locale]}</p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p>{dict.footer.copyright}</p>
            <p className="font-mono">{dict.footer.holdingNote}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
