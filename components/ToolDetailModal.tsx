'use client';

import { useEffect, useState } from 'react';
import {
  X,
  ArrowUpRight,
  Copy,
  Check,
  Globe,
  FolderGit2,
  GitBranch,
  Star,
  GitFork,
} from 'lucide-react';
import type { Dictionary, Locale } from '@/lib/i18n';
import type { ToolItem } from '@/lib/tools';
import {
  extractHostname,
  getDetailedDescription,
  openHref,
  splitParagraphs,
} from '@/lib/tools';
import { ACCOUNT_COPY } from '@/lib/account-i18n';
import ToolGallery from './ToolGallery';

interface ToolDetailModalProps {
  item: ToolItem | null;
  dict: Dictionary;
  locale: Locale;
  onClose: () => void;
}

export default function ToolDetailModal({
  item,
  dict,
  locale,
  onClose,
}: ToolDetailModalProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedClone, setCopiedClone] = useState(false);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Khi lightbox ảnh đang mở, Esc chỉ đóng lightbox (xem ToolGallery).
      if (e.key === 'Escape' && !document.body.dataset.lightboxOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const description =
    locale === 'zh' && item.descriptionZh
      ? item.descriptionZh
      : locale === 'en' && item.descriptionEn
        ? item.descriptionEn
        : item.description;

  const detailed = getDetailedDescription(item, locale);
  const isGithub = item.type !== 'web';
  const cloneCommand = item.type === 'github' ? `git clone ${item.url}.git` : null;
  const formattedUpdated = item.updatedAt
    ? new Date(item.updatedAt).toLocaleDateString(
        locale === 'zh' ? 'zh-CN' : locale === 'en' ? 'en-US' : 'vi-VN',
        { year: 'numeric', month: 'short', day: 'numeric' },
      )
    : null;

  const handleCopyUrl = async () => {
    try {
      const link = item.paid ? new URL(openHref(item), window.location.origin).toString() : item.url;
      await navigator.clipboard.writeText(link);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyClone = async () => {
    if (!cloneCommand) return;
    try {
      await navigator.clipboard.writeText(cloneCommand);
      setCopiedClone(true);
      setTimeout(() => setCopiedClone(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tool-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 sm:p-8 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center text-neutral-800 dark:text-neutral-200 shrink-0">
              {isGithub ? (
                <FolderGit2 className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Globe className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {isGithub ? dict.modal.categoryGithub : dict.modal.categoryWeb}
              </p>
              <h2
                id="tool-detail-title"
                className="font-display text-xl font-bold text-neutral-900 dark:text-neutral-100 truncate"
              >
                {item.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.modal.close}
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {item.images && item.images.length > 0 && (
          <div className="mt-5">
            <ToolGallery
              images={item.images}
              locale={locale}
              labels={dict.modal.gallery}
              name={item.name}
            />
          </div>
        )}

        <p className="mt-5 text-sm sm:text-base text-neutral-700 dark:text-neutral-300 leading-relaxed">
          {description}
        </p>

        {detailed && (
          <div className="mt-6 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              {dict.modal.detailTitle}
            </h3>
            {splitParagraphs(detailed).map((paragraph, i) => (
              <p
                key={i}
                className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed"
              >
                {paragraph}
              </p>
            ))}
          </div>
        )}

        {/* Clean Metadata List */}
        <dl className="mt-6 divide-y divide-neutral-100 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800 text-xs">
          <div className="py-3 flex items-center justify-between gap-4">
            <dt className="text-neutral-500 dark:text-neutral-400 shrink-0">
              {dict.modal.domainLabel}
            </dt>
            <dd className="font-mono text-neutral-900 dark:text-neutral-100 truncate">
              {item.paid ? ACCOUNT_COPY[locale].paidBadge : extractHostname(item.url)}
            </dd>
          </div>

          {isGithub && item.language && (
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-neutral-500 dark:text-neutral-400 shrink-0">
                {dict.modal.languageLabel}
              </dt>
              <dd className="font-mono text-neutral-900 dark:text-neutral-100">
                {item.language}
              </dd>
            </div>
          )}

          {isGithub && (typeof item.stars === 'number' || typeof item.forks === 'number') && (
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-neutral-500 dark:text-neutral-400 shrink-0">GitHub</dt>
              <dd className="flex items-center gap-3 font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
                {typeof item.stars === 'number' && (
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                    {item.stars} {dict.github.starsLabel}
                  </span>
                )}
                {typeof item.forks === 'number' && (
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="w-3.5 h-3.5 text-neutral-500" aria-hidden="true" />
                    {item.forks} {dict.github.forksLabel}
                  </span>
                )}
              </dd>
            </div>
          )}

          {isGithub && item.license && (
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-neutral-500 dark:text-neutral-400 shrink-0">
                {dict.modal.licenseLabel}
              </dt>
              <dd className="font-mono text-neutral-900 dark:text-neutral-100">
                {item.license}
              </dd>
            </div>
          )}

          {isGithub && formattedUpdated && (
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-neutral-500 dark:text-neutral-400 shrink-0">
                {dict.modal.updatedLabel}
              </dt>
              <dd className="font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
                {formattedUpdated}
              </dd>
            </div>
          )}

          {item.tags.length > 0 && (
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-neutral-500 dark:text-neutral-400 shrink-0">
                {dict.modal.tagsLabel}
              </dt>
              <dd className="font-mono text-neutral-700 dark:text-neutral-300 text-right">
                {item.tags.map((t) => `#${t}`).join(' · ')}
              </dd>
            </div>
          )}
        </dl>

        {cloneCommand && (
          <div className="mt-5">
            <div className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
              {dict.modal.cloneLabel}
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
              <code className="font-mono text-xs text-neutral-800 dark:text-neutral-200 truncate">
                {cloneCommand}
              </code>
              <button
                type="button"
                onClick={handleCopyClone}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
              >
                {copiedClone ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {dict.github.copiedClone}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{dict.tools.copyLink}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            {copiedUrl ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{dict.tools.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{dict.tools.copyLink}</span>
              </>
            )}
          </button>

          <a
            href={openHref(item)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
          >
            {isGithub && <GitBranch className="w-4 h-4" aria-hidden="true" />}
            <span>{isGithub ? dict.github.viewSource : dict.tools.openTool}</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
