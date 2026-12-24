import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllTools } from '@/lib/tools';
import { isSupportedLocale, SUPPORTED_LOCALES } from '@/lib/geo';
import { TOOL_CONTENT, getToolContentBySlug } from '@/lib/tool-content';
import { getSiteUrl, SEO_BY_LOCALE } from '@/lib/seo';
import { dictionaries, type Locale } from '@/lib/i18n';
import ToolGallery from '@/components/ToolGallery';
import { getDetailedDescription, openHref, splitParagraphs } from '@/lib/tools';
import { ACCOUNT_COPY } from '@/lib/account-i18n';

interface Props { params: Promise<{ locale: string; slug: string }> }

// Web tools are not open source, so they get their own labels and no license field.
const WEB_L: Record<Locale, { oss: string; get: string }> = {
  vi: { oss: 'Công cụ web · Miễn phí', get: 'Mở công cụ miễn phí' },
  en: { oss: 'Web tool · Free', get: 'Open the free tool' },
  zh: { oss: '网页工具 · 免费', get: '免费使用此工具' },
};

const L: Record<Locale, Record<string, string>> = {
  vi: { home: 'Trang chủ', detail: 'Mô tả chi tiết', features: 'Tính năng nổi bật', how: 'Cách sử dụng', use: 'Ứng dụng thực tế', faq: 'Câu hỏi thường gặp', get: 'Tải mã nguồn miễn phí', related: 'Dự án mã nguồn mở khác', oss: 'Mã nguồn mở · Miễn phí' },
  en: { home: 'Home', detail: 'Detailed description', features: 'Key features', how: 'How to use', use: 'Use cases', faq: 'Frequently asked questions', get: 'Download source code free', related: 'More open-source projects', oss: 'Open source · Free' },
  zh: { home: '首页', detail: '详细介绍', features: '核心功能', how: '使用方法', use: '应用场景', faq: '常见问题', get: '免费下载源码', related: '更多开源项目', oss: '开源 · 免费' },
};

export function generateStaticParams() {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    Object.values(TOOL_CONTENT).map((t) => ({ locale, slug: t.slug })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const entry = getToolContentBySlug(slug);
  if (!isSupportedLocale(locale) || !entry) return {};
  const c = entry.content[locale];
  const path = `/${locale}/tools/${slug}`;
  return {
    title: c.seoTitle,
    description: c.seoDescription,
    keywords: c.keywords,
    alternates: {
      canonical: path,
      languages: Object.fromEntries([
        ...SUPPORTED_LOCALES.map((l) => [l, `/${l}/tools/${slug}`]),
        ['x-default', `/vi/tools/${slug}`],
      ]),
    },
    openGraph: {
      type: 'article',
      url: path,
      title: c.seoTitle,
      description: c.seoDescription,
      siteName: 'Ravishton',
      locale: SEO_BY_LOCALE[locale].ogLocale,
      alternateLocale: SUPPORTED_LOCALES.filter((l) => l !== locale).map((l) => SEO_BY_LOCALE[l].ogLocale),
    },
    twitter: { card: 'summary_large_image', title: c.seoTitle, description: c.seoDescription },
  };
}

export default async function ToolPage({ params }: Props) {
  const { locale, slug } = await params;
  const entry = getToolContentBySlug(slug);
  if (!isSupportedLocale(locale) || !entry) notFound();
  const tool = getAllTools().find((t) => t.id === entry.id);
  if (!tool) notFound();

  const c = entry.content[locale];
  const isWeb = tool.type === 'web';
  const t = isWeb ? { ...L[locale], ...WEB_L[locale] } : L[locale];
  const site = getSiteUrl();
  const url = `${site}/${locale}/tools/${slug}`;
  const detailed = getDetailedDescription(tool, locale);
  const related = getAllTools().filter((x) => x.type === 'opensource' && x.id !== tool.id);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.home, item: `${site}/${locale}` },
          { '@type': 'ListItem', position: 2, name: tool.name, item: url },
        ],
      },
      {
        '@type': 'SoftwareApplication',
        name: tool.name,
        applicationCategory: entry.category,
        operatingSystem: 'Windows, macOS, Linux',
        description: c.seoDescription,
        url,
        ...(tool.paid ? {} : { downloadUrl: tool.url }),
        inLanguage: locale,
        keywords: c.keywords.join(', '),
        isAccessibleForFree: true,
        ...(tool.type !== 'web' ? { license: 'https://opensource.org/licenses' } : {}),
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${site}/#organization` },
      },
      {
        '@type': 'FAQPage',
        mainEntity: c.faqs.map((f) => ({
          '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'HowTo',
        name: c.headline,
        step: c.howItWorks.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })),
      },
    ],
  };

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="text-xs font-mono text-neutral-500">
        <Link href={`/${locale}`} className="hover:text-blue-600">{t.home}</Link> / <span>{tool.name}</span>
      </nav>
      <p className="mt-6 text-xs font-medium text-blue-600 dark:text-blue-400">{t.oss}</p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight">{c.headline}</h1>
      <p className="mt-5 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">{c.intro}</p>
      <a href={openHref(tool)} {...(tool.paid ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
        className="mt-6 inline-flex items-center px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
        {tool.paid ? ACCOUNT_COPY[locale].open : t.get}
      </a>

      {tool.images && tool.images.length > 0 && (
        <section className="mt-10">
          <ToolGallery
            images={tool.images}
            locale={locale}
            labels={dictionaries[locale].modal.gallery}
            name={tool.name}
          />
        </section>
      )}

      {detailed && (
        <section className="mt-12">
          <h2 className="font-display text-xl font-semibold">{t.detail}</h2>
          <div className="mt-4 space-y-4 text-neutral-700 dark:text-neutral-300 leading-relaxed">
            {splitParagraphs(detailed).map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-display text-xl font-semibold">{t.features}</h2>
        <ul className="mt-4 list-disc pl-5 space-y-2 text-neutral-700 dark:text-neutral-300">
          {c.features.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold">{t.how}</h2>
        <ol className="mt-4 list-decimal pl-5 space-y-2 text-neutral-700 dark:text-neutral-300">
          {c.howItWorks.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold">{t.use}</h2>
        <ul className="mt-4 list-disc pl-5 space-y-2 text-neutral-700 dark:text-neutral-300">
          {c.useCases.map((u) => <li key={u}>{u}</li>)}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold">{t.faq}</h2>
        <dl className="mt-4 space-y-5">
          {c.faqs.map((f) => (
            <div key={f.q}>
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1 text-neutral-700 dark:text-neutral-300">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12 border-t border-neutral-200 dark:border-neutral-800 pt-8">
        <h2 className="font-display text-xl font-semibold">{t.related}</h2>
        <ul className="mt-4 grid sm:grid-cols-2 gap-3">
          {related.map((r) => {
            const s = TOOL_CONTENT[r.id]?.slug;
            return s ? (
              <li key={r.id}>
                <Link href={`/${locale}/tools/${s}`} className="text-blue-600 dark:text-blue-400 hover:underline">
                  {TOOL_CONTENT[r.id].content[locale].headline}
                </Link>
              </li>
            ) : null;
          })}
        </ul>
      </section>
    </main>
  );
}
