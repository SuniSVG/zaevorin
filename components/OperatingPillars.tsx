'use client';

import { ArrowUpRight, Check } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';

interface OperatingPillarsProps {
  dict: Dictionary;
}

export default function OperatingPillars({ dict }: OperatingPillarsProps) {
  const [firstPillar, secondPillar, thirdPillar] = dict.pillars.items;

  return (
    <section
      id="pillars"
      className="border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-balance">
            {dict.pillars.sectionTitle}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {dict.pillars.sectionSubtitle}
          </p>
        </div>

        {/* Asymmetric Bento Grid: 2+1 on top row, full-width horizontal split on bottom row */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {firstPillar && (
            <article className="lg:col-span-2 flex flex-col justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400 tabular-nums">
                    {firstPillar.index}
                  </span>
                  <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                    {firstPillar.ventureDomain}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl sm:text-2xl font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                  {firstPillar.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-2xl">
                  {firstPillar.description}
                </p>

                <ul className="mt-6 pt-5 border-t border-neutral-100 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {firstPillar.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300"
                    >
                      <Check
                        className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  {firstPillar.ventureName}
                </span>
                <a
                  href={firstPillar.ventureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
                >
                  <span>{dict.pillars.visitVenture}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          )}

          {secondPillar && (
            <article className="lg:col-span-1 flex flex-col justify-between rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400 tabular-nums">
                    {secondPillar.index}
                  </span>
                  <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400 truncate">
                    {secondPillar.ventureDomain}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                  {secondPillar.title}
                </h3>
                <p className="mt-2.5 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {secondPillar.description}
                </p>

                <ul className="mt-6 pt-5 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5">
                  {secondPillar.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300"
                    >
                      <Check
                        className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800/80 flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                  {secondPillar.ventureName}
                </span>
                <a
                  href={secondPillar.ventureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
                >
                  <span>{dict.pillars.visitVenture}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          )}

          {thirdPillar && (
            <article className="lg:col-span-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-mono font-medium text-blue-600 dark:text-blue-400 tabular-nums">
                    {thirdPillar.index}
                  </span>
                  <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                    ·
                  </span>
                  <span className="font-mono text-neutral-500 dark:text-neutral-400">
                    {thirdPillar.ventureDomain}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-xl font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                  {thirdPillar.title}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {thirdPillar.description}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 shrink-0">
                <ul className="space-y-2">
                  {thirdPillar.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-2 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300"
                    >
                      <Check
                        className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={thirdPillar.ventureUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 hover:border-neutral-300 dark:hover:border-neutral-700 text-xs font-semibold text-neutral-900 dark:text-neutral-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>
                    {thirdPillar.ventureName} — {dict.pillars.visitVenture}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
