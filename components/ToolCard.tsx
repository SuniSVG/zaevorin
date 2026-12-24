'use client';

import { useState } from 'react';
import {
  Globe,
  Activity,
  Shield,
  Braces,
  Terminal,
  FileText,
  Wrench,
  ArrowUpRight,
  Copy,
  Check,
  Info,
} from 'lucide-react';
import type { Dictionary, Locale } from '@/lib/i18n';
import type { ToolItem } from '@/lib/tools';
import { extractHostname, openHref } from '@/lib/tools';
import { ACCOUNT_COPY } from '@/lib/account-i18n';
import ToolCover from './ToolCover';

interface ToolCardProps {
  tool: ToolItem;
  dict: Dictionary;
  locale: Locale;
  onSelectTag?: (tag: string) => void;
  onOpenDetail?: (tool: ToolItem) => void;
}

function renderToolIcon(iconKey?: string) {
  const cls = 'w-5 h-5';
  switch (iconKey) {
    case 'globe':
      return <Globe className={cls} aria-hidden="true" />;
    case 'activity':
      return <Activity className={cls} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cls} aria-hidden="true" />;
    case 'braces':
      return <Braces className={cls} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={cls} aria-hidden="true" />;
    case 'file-text':
      return <FileText className={cls} aria-hidden="true" />;
    default:
      return <Wrench className={cls} aria-hidden="true" />;
  }
}

export default function ToolCard({
  tool,
  dict,
  locale,
  onSelectTag,
  onOpenDetail,
}: ToolCardProps) {
  const [copied, setCopied] = useState(false);

  const description =
    locale === 'zh' && tool.descriptionZh
      ? tool.descriptionZh
      : locale === 'en' && tool.descriptionEn
        ? tool.descriptionEn
        : tool.description;
  const href = openHref(tool);
  const host = tool.paid ? ACCOUNT_COPY[locale].paidBadge : extractHostname(tool.url);

  const handleCopyLink = async () => {
    try {
      // Công cụ trả phí: copy đường dẫn tuyệt đối tới route mở khóa.
      const link = tool.paid ? new URL(href, window.location.origin).toString() : tool.url;
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors duration-150">
      <div>
        {tool.images && tool.images.length > 0 && (
          <ToolCover image={tool.images[0]} locale={locale} fallbackAlt={tool.name} />
        )}

        {/* Top row: Icon + clean unboxed metadata (Zero-Pill discipline) */}
        <div className="flex items-center justify-between gap-4">
          <div className="w-10 h-10 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center text-neutral-800 dark:text-neutral-200 shrink-0">
            {renderToolIcon(tool.icon)}
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 min-w-0">
            {tool.featured ? (
              <>
                <span className="font-medium text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0">
                  {dict.tools.featuredText}
                </span>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            <span className="font-mono truncate">{host}</span>
          </div>
        </div>

        {/* Title & Description */}
        <h3 className="mt-5 font-display text-lg font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
          {tool.name}
        </h3>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          {description}
        </p>

        {/* Interactive Unboxed Tag Tokens */}
        {tool.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-neutral-500 dark:text-neutral-400">
            {tool.tags.map((tag, index) => (
              <span key={tag} className="inline-flex items-center gap-2.5">
                {index > 0 && (
                  <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                    /
                  </span>
                )}
                {onSelectTag ? (
                  <button
                    type="button"
                    onClick={() => onSelectTag(tag)}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-xs"
                  >
                    #{tag}
                  </button>
                ) : (
                  <span>#{tag}</span>
                )}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Action Row */}
      <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800/80 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={href}
          data-cursor={dict.tools.openTool}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
        >
          <span>{dict.tools.openTool}</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </a>

        <div className="flex items-center gap-1">
          {onOpenDetail && (
            <button
              type="button"
              onClick={() => onOpenDetail(tool)}
              aria-label={`${dict.tools.details}: ${tool.name}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-md text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dict.tools.details}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label={`${dict.tools.copyLink}: ${tool.name}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-md text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-700 dark:text-emerald-400">{dict.tools.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{dict.tools.copyLink}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
