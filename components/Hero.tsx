'use client';

import { ArrowDown, ArrowUpRight, Globe, Activity, FolderGit2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { Dictionary, Locale } from '@/lib/i18n';
import type { ToolItem } from '@/lib/tools';
import { extractHostname } from '@/lib/tools';

interface HeroProps {
  dict: Dictionary;
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  webCount: number;
  githubCount: number;
  featuredTools: ToolItem[];
}

export default function Hero({
  dict,
  locale,
  onChangeLocale,
  webCount,
  githubCount,
  featuredTools,
}: HeroProps) {
  return (
    <section className="relative border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 overflow-hidden">
      {/* Subtle architectural coordinate grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:48px_48px]"
      />

      <div className="relative max-w-[1200px] mx-auto px-6 pt-12 pb-14 lg:pt-20 lg:pb-16">
        {/* Top utility row: quiet text kicker + trilingual segmented control */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400 tracking-normal">
            {dict.hero.kicker}
          </p>

          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center p-1 rounded-lg bg-neutral-200/70 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          >
            <button
              type="button"
              onClick={() => onChangeLocale('vi')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                locale === 'vi'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              Tiếng Việt
            </button>
            <button
              type="button"
              onClick={() => onChangeLocale('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                locale === 'en'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLocale('zh')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                locale === 'zh'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
              }`}
            >
              中文
            </button>
          </div>
        </div>

        {/* Main 2-column balanced Hero grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <h1
              className="font-display font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-balance leading-[1.08] max-w-2xl"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)' }}
            >
              {dict.hero.title}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-xl">
              {dict.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#tools"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-neutral-950"
              >
                <span>{dict.hero.primaryCta}</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#company"
                className="inline-flex items-center gap-1.5 px-4 py-3 min-h-[44px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-300 dark:hover:border-neutral-700 text-neutral-800 dark:text-neutral-200 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <span>{dict.hero.secondaryCta}</span>
              </a>
            </div>
          </motion.div>

          {/* Right column: ZAEVORIN Flagship Ventures Matrix */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  {dict.hero.featuredLabel}
                </h2>
                <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                  {dict.hero.portfolioTag}
                </span>
              </div>

              <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {featuredTools.slice(0, 3).map((tool) => {
                  const description =
                    locale === 'zh' && tool.descriptionZh
                      ? tool.descriptionZh
                      : locale === 'en' && tool.descriptionEn
                        ? tool.descriptionEn
                        : tool.description;
                  const host = extractHostname(tool.url);

                  return (
                    <a
                      key={tool.id}
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block py-4 first:pt-4 last:pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="mt-0.5 w-9 h-9 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center shrink-0 text-neutral-700 dark:text-neutral-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {tool.type !== 'web' ? (
                              <FolderGit2 className="w-4 h-4" aria-hidden="true" />
                            ) : tool.icon === 'activity' ? (
                              <Activity className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Globe className="w-4 h-4" aria-hidden="true" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                              <span className="font-mono truncate">{host}</span>
                              <span aria-hidden="true">·</span>
                              <span>{tool.type !== 'web' ? 'GitHub' : 'Web'}</span>
                            </div>
                            <h3 className="mt-0.5 text-base font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                              {tool.name}
                            </h3>
                            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                              {description}
                            </p>
                          </div>
                        </div>

                        <ArrowUpRight
                          className="w-4 h-4 text-neutral-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150 shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
              <span>{dict.hero.spotlightFooter}</span>
              <a
                href="#tools"
                className="font-medium text-neutral-800 dark:text-neutral-200 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0 ml-3"
              >
                {dict.hero.viewDirectory} →
              </a>
            </div>
          </motion.div>
        </div>

        {/* Full-width 4-column Institutional KPI Strip */}
        <div className="mt-12 lg:mt-16 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200 dark:divide-neutral-800">
          <div className="p-5 sm:p-6">
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
              {String(dict.pillars.items.length).padStart(2, '0')}
            </div>
            <div className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {dict.hero.statsPillars}
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
              {String(webCount).padStart(2, '0')}
            </div>
            <div className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {dict.hero.statsWeb}
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
              {String(githubCount).padStart(2, '0')}
            </div>
            <div className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {dict.hero.statsGithub}
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-neutral-900 dark:text-neutral-100">
              VI / EN / 中文
            </div>
            <div className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {dict.hero.statsMarkets}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
