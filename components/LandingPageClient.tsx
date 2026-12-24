'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { dictionaries, type Locale } from '@/lib/i18n';
import type { ToolItem } from '@/lib/tools';
import Header from './Header';
import Hero from './Hero';
import OperatingPillars from './OperatingPillars';
import ToolsShowcase, { type DivisionScope } from './ToolsShowcase';
import CompanyOverview from './CompanyOverview';
import ToolDetailModal from './ToolDetailModal';
import Footer from './Footer';
import Marquee from './fx/Marquee';
import Reveal from './fx/Reveal';
import ScrollProgress from './fx/ScrollProgress';
import CustomCursor from './fx/CustomCursor';
import BackToTop from './fx/BackToTop';

interface LandingPageClientProps {
  initialLocale: Locale;
  webTools: ToolItem[];
  githubRepos: ToolItem[];
  featuredTools: ToolItem[];
}

const THEME_KEY = 'sonnestra-theme';
const LOCALE_COOKIE = 'ravishton-locale';
const PREF_EVENT = 'ravishton-pref-change';
const FESTIVE_KEY = 'sonnestra-festive';

function subscribeToPrefs(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(PREF_EVENT, callback);
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  mql.addEventListener('change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(PREF_EVENT, callback);
    mql.removeEventListener('change', callback);
  };
}

function getThemeSnapshot(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

function matchesSearchQuery(item: ToolItem, query: string): boolean {
  if (!query) return true;
  const name = item.name.toLowerCase();
  const descVi = item.description.toLowerCase();
  const descEn = (item.descriptionEn ?? '').toLowerCase();
  const descZh = (item.descriptionZh ?? '').toLowerCase();
  return (
    name.includes(query) ||
    descVi.includes(query) ||
    descEn.includes(query) ||
    descZh.includes(query)
  );
}

export default function LandingPageClient({
  initialLocale,
  webTools,
  githubRepos,
  featuredTools,
}: LandingPageClientProps) {
  const router = useRouter();
  const isDark = useSyncExternalStore(subscribeToPrefs, getThemeSnapshot, () => false);
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [searchQuery, setSearchQuery] = useState('');
  const [scope, setScope] = useState<DivisionScope>('all');
  const [selectedItem, setSelectedItem] = useState<ToolItem | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [festive, setFestive] = useState(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(FESTIVE_KEY) === 'off') setFestive(false);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleToggleFestive = () => {
    const next = !festive;
    setFestive(next);
    try {
      localStorage.setItem(FESTIVE_KEY, next ? 'on' : 'off');
    } catch {
      // Ignore storage errors
    }
  };

  const marqueeItems = useMemo(
    () => [...webTools, ...githubRepos].map((item) => item.name),
    [webTools, githubRepos],
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.key === '/' && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const handleToggleTheme = () => {
    const next = !isDark;
    try {
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event(PREF_EVENT));
  };

  const handleChangeLocale = (nextLocale: Locale) => {
    setLocale(nextLocale);
    try {
      document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
      localStorage.setItem(LOCALE_COOKIE, nextLocale);
    } catch {
      // Ignore storage errors
    }
    router.push(`/${nextLocale}`, { scroll: false });
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredWebTools = useMemo(
    () => webTools.filter((tool) => matchesSearchQuery(tool, normalizedQuery)),
    [webTools, normalizedQuery],
  );

  const filteredGithubRepos = useMemo(
    () => githubRepos.filter((repo) => matchesSearchQuery(repo, normalizedQuery)),
    [githubRepos, normalizedQuery],
  );

  const dict = dictionaries[locale];

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollProgress />
      <CustomCursor />
      <Header dict={dict} locale={locale} isDark={isDark} onToggleTheme={handleToggleTheme} />
      <main className="flex-1">
        <Hero
          dict={dict}
          locale={locale}
          onChangeLocale={handleChangeLocale}
          webCount={webTools.length}
          githubCount={githubRepos.length}
          featuredTools={featuredTools}
          festive={festive}
          onToggleFestive={handleToggleFestive}
        />

        <Marquee items={marqueeItems} />

        {/* Executive Command Search & Division Scope Bar */}
        <section
          aria-label="Search tools and repositories"
          className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/50"
        >
          <div className="max-w-[1200px] mx-auto px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative w-full lg:max-w-md">
              <Search
                className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={dict.tools.searchPlaceholder}
                aria-label={dict.tools.searchPlaceholder}
                className="w-full h-11 pl-10 pr-20 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-shadow"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={dict.tools.resetFilter}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-neutral-400 dark:text-neutral-500 pointer-events-none"
                >
                  {dict.tools.shortcutHint}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
              {/* Division Scope Tabs */}
              <div
                role="group"
                aria-label="Division scope filter"
                className="inline-flex items-center p-1 rounded-lg bg-neutral-200/70 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
              >
                {(
                  [
                    { key: 'all', label: dict.search.scopeAll },
                    { key: 'web', label: dict.search.scopeWeb },
                    { key: 'github', label: dict.search.scopeGithub },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setScope(tab.key)}
                    className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      scope === tab.key
                        ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400 whitespace-nowrap shrink-0">
                <span>
                  {filteredWebTools.length}/{webTools.length} Web
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {filteredGithubRepos.length}/{githubRepos.length} OSS
                </span>
              </div>
            </div>
          </div>
        </section>

        <Reveal>
          <OperatingPillars dict={dict} />
        </Reveal>

        <Reveal>
        <ToolsShowcase
          allWebTools={webTools}
          webTools={filteredWebTools}
          githubRepos={filteredGithubRepos}
          totalGithubCount={githubRepos.length}
          scope={scope}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          onOpenDetail={setSelectedItem}
          dict={dict}
          locale={locale}
        />
        </Reveal>

        <Reveal>
          <CompanyOverview dict={dict} />
        </Reveal>
      </main>
      <Footer dict={dict} locale={locale} onChangeLocale={handleChangeLocale} />
      <BackToTop locale={locale} />
      <ToolDetailModal
        item={selectedItem}
        dict={dict}
        locale={locale}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
