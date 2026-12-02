'use client';

import { useMemo, useState } from 'react';
import type { Dictionary, Locale } from '@/lib/i18n';
import type { ToolItem } from '@/lib/tools';
import { getUniqueTags } from '@/lib/tools';
import ToolCard from './ToolCard';
import GithubCard from './GithubCard';
import SpotlightCard from './fx/SpotlightCard';

export type DivisionScope = 'all' | 'web' | 'github';

interface ToolsShowcaseProps {
  allWebTools: ToolItem[];
  webTools: ToolItem[];
  githubRepos: ToolItem[];
  totalGithubCount: number;
  scope: DivisionScope;
  searchQuery: string;
  onClearSearch: () => void;
  onOpenDetail: (item: ToolItem) => void;
  dict: Dictionary;
  locale: Locale;
}

export default function ToolsShowcase({
  allWebTools,
  webTools,
  githubRepos,
  totalGithubCount,
  scope,
  searchQuery,
  onClearSearch,
  onOpenDetail,
  dict,
  locale,
}: ToolsShowcaseProps) {
  const [activeTag, setActiveTag] = useState<string>('all');

  const availableTags = useMemo(() => getUniqueTags(allWebTools), [allWebTools]);

  const filteredByTagTools = useMemo(() => {
    if (activeTag === 'all') return webTools;
    return webTools.filter((tool) => tool.tags.includes(activeTag));
  }, [webTools, activeTag]);

  const handleReset = () => {
    setActiveTag('all');
    if (searchQuery) {
      onClearSearch();
    }
  };

  const handleTagToggle = (tag: string) => {
    setActiveTag((prev) => (prev === tag ? 'all' : tag));
  };

  const showWebSection = scope === 'all' || scope === 'web';
  const showGithubSection = scope === 'all' || scope === 'github';

  return (
    <>
      {/* Hosted Web Products Section */}
      {showWebSection && (
        <section
          id="tools"
          className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 scroll-mt-16"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
                {dict.tools.sectionTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-2xl">
                {dict.tools.sectionSubtitle}
              </p>
            </div>

            <p className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400 whitespace-nowrap shrink-0">
              {dict.tools.showingCount(filteredByTagTools.length, allWebTools.length)}
            </p>
          </div>

          {/* Tag Filter Tabs */}
          <div className="mt-8 flex items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Tag filter"
              className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-neutral-200/60 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
            >
              <button
                type="button"
                onClick={() => setActiveTag('all')}
                className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  activeTag === 'all'
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                {dict.tools.allTags}
              </button>
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveTag(tag)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    activeTag === tag
                      ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Tools Grid or Empty State */}
          {filteredByTagTools.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredByTagTools.map((tool) => (
                <SpotlightCard key={tool.id}>
                  <ToolCard
                    tool={tool}
                    dict={dict}
                    locale={locale}
                    onSelectTag={handleTagToggle}
                    onOpenDetail={onOpenDetail}
                  />
                </SpotlightCard>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-6 py-14 text-center">
              <h3 className="font-display text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                {dict.tools.emptyTitle}
              </h3>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
                {dict.tools.emptyDesc}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-6 inline-flex items-center px-4 py-2 min-h-[40px] rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                {dict.tools.resetFilter}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Separated GitHub Open-Source Lab Section */}
      {showGithubSection && (
        <section
          id="github"
          className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-100/60 dark:bg-neutral-900/40 scroll-mt-16"
        >
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
                  {dict.github.sectionTitle}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {dict.github.sectionSubtitle}
                </p>
              </div>

              <p className="text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400 whitespace-nowrap shrink-0">
                {dict.github.showingCount(githubRepos.length, totalGithubCount)}
              </p>
            </div>

            {githubRepos.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {githubRepos.map((repo) => (
                  <SpotlightCard key={repo.id}>
                    <GithubCard
                      repo={repo}
                      dict={dict}
                      locale={locale}
                      onOpenDetail={onOpenDetail}
                    />
                  </SpotlightCard>
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-6 py-14 text-center">
                <h3 className="font-display text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  {dict.github.emptyTitle}
                </h3>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
                  {dict.github.emptyDesc}
                </p>
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="mt-6 inline-flex items-center px-4 py-2 min-h-[40px] rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
                >
                  {dict.tools.resetFilter}
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
