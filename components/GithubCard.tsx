'use client';

import { useState } from 'react';
import {
  FolderGit2,
  GitBranch,
  Star,
  GitFork,
  ArrowUpRight,
  Copy,
  Check,
  Info,
} from 'lucide-react';
import type { Dictionary, Locale } from '@/lib/i18n';
import Link from 'next/link';
import type { ToolItem } from '@/lib/tools';
import { getToolContent } from '@/lib/tool-content';
import ToolCover from './ToolCover';

interface GithubCardProps {
  repo: ToolItem;
  dict: Dictionary;
  locale: Locale;
  onOpenDetail?: (repo: ToolItem) => void;
}

export default function GithubCard({ repo, dict, locale, onOpenDetail }: GithubCardProps) {
  const [copiedClone, setCopiedClone] = useState(false);

  const description =
    locale === 'zh' && repo.descriptionZh
      ? repo.descriptionZh
      : locale === 'en' && repo.descriptionEn
        ? repo.descriptionEn
        : repo.description;

  const detail = getToolContent(repo.id);
  const readMore = { vi: 'Đọc chi tiết', en: 'Read more', zh: '查看详情' }[locale];
  const isZip = repo.type === 'opensource';

  const handleCopyClone = async () => {
    try {
      await navigator.clipboard.writeText(`git clone ${repo.url}.git`);
      setCopiedClone(true);
      setTimeout(() => setCopiedClone(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <article className="flex flex-col justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors duration-150">
      <div>
        {repo.images && repo.images.length > 0 && (
          <ToolCover image={repo.images[0]} locale={locale} fallbackAlt={repo.name} />
        )}

        {/* Repo Header Metadata */}
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <FolderGit2 className="w-4 h-4 text-neutral-700 dark:text-neutral-300" aria-hidden="true" />
            <span>{dict.github.openSourceText}</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            {repo.language && (
              <span className="font-mono text-neutral-700 dark:text-neutral-300">
                {repo.language}
              </span>
            )}
            {repo.language && typeof repo.stars === 'number' && (
              <span aria-hidden="true">·</span>
            )}
            {typeof repo.stars === 'number' && (
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Star className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                <span>{repo.stars}</span>
              </span>
            )}
            {typeof repo.forks === 'number' && repo.forks > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <GitFork className="w-3.5 h-3.5 text-neutral-400" aria-hidden="true" />
                  <span>{repo.forks}</span>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Repository Name & Description */}
        <h3 className="mt-4 font-mono text-base font-semibold text-neutral-900 dark:text-neutral-100 break-words">
          {repo.name}
        </h3>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          {description}
        </p>

        {/* Unboxed Tags */}
        {repo.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-neutral-500 dark:text-neutral-400">
            {repo.tags.map((tag, index) => (
              <span key={tag} className="inline-flex items-center gap-2.5">
                {index > 0 && (
                  <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                    /
                  </span>
                )}
                <span>#{tag}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Action Link + Clone & Details */}
      <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800/80 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
        >
          <GitBranch className="w-4 h-4" aria-hidden="true" />
          <span>{isZip ? { vi: 'Tải mã nguồn', en: 'Download source', zh: '下载源码' }[locale] : dict.github.viewSource}</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </a>

        <div className="flex items-center gap-1">
          {onOpenDetail && (
            <button
              type="button"
              onClick={() => onOpenDetail(repo)}
              aria-label={`${dict.tools.details}: ${repo.name}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-md text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dict.tools.details}</span>
            </button>
          )}

          {detail && (
            <Link
              href={`/${locale}/tools/${detail.slug}`}
              className="inline-flex items-center px-2.5 py-1.5 min-h-[36px] rounded-md text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
            >
              {readMore}
            </Link>
          )}

          {!isZip && (<button
            type="button"
            onClick={handleCopyClone}
            aria-label={`${dict.github.copyClone}: ${repo.name}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-md text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {copiedClone ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-700 dark:text-emerald-400">
                  {dict.github.copiedClone}
                </span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{dict.github.copyClone}</span>
              </>
            )}
          </button>)}
        </div>
      </div>
    </article>
  );
}
