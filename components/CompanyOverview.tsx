'use client';

import Image from 'next/image';
import { Building2 } from 'lucide-react';
import hqArchitectureImg from '@/src/assets/images/zaevorin_hq_architecture_1796116698197.jpg';
import type { Dictionary } from '@/lib/i18n';

interface CompanyOverviewProps {
  dict: Dictionary;
}

export default function CompanyOverview({ dict }: CompanyOverviewProps) {
  return (
    <section
      id="company"
      className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Corporate Thesis & Operating Principles */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 text-balance">
                {dict.company.sectionTitle}
              </h2>
              <p className="mt-3 text-base text-neutral-800 dark:text-neutral-200 font-medium leading-relaxed">
                {dict.company.sectionLead}
              </p>
              <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {dict.company.overviewParagraph}
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-neutral-200 dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {dict.company.principlesTitle}
              </h3>

              <div className="mt-5 divide-y divide-neutral-200 dark:divide-neutral-800">
                {dict.company.principles.map((item) => (
                  <div key={item.index} className="py-4 first:pt-2 last:pb-0 flex items-start gap-4">
                    <span className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400 tabular-nums pt-0.5 shrink-0">
                      {item.index}
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Visual Carrier + Corporate Facts */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-900">
              {/* Fallback surface behind Image */}
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-950 text-neutral-600"
              >
                <Building2 className="w-10 h-10" />
              </div>

              <Image
                src={hqArchitectureImg}
                alt={dict.company.imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 560px"
                referrerPolicy="no-referrer"
                className="object-cover"
              />

              {/* Measured 4.5:1 Contrast Scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="font-mono text-xs text-neutral-200 tracking-normal">
                  {dict.company.imageCaption}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 pb-3.5 border-b border-neutral-200 dark:border-neutral-800">
                {dict.company.factsTitle}
              </h3>

              <dl className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {dict.company.facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="py-3.5 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-6"
                  >
                    <dt className="text-xs text-neutral-500 dark:text-neutral-400 shrink-0">
                      {fact.label}
                    </dt>
                    <dd className="text-sm font-medium text-neutral-900 dark:text-neutral-100 sm:text-right">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
