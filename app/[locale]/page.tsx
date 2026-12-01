import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAllTools, getGithubRepos, getWebTools } from '@/lib/tools';
import { enrichGithubRepos } from '@/lib/github';
import { isSupportedLocale, SUPPORTED_LOCALES } from '@/lib/geo';
import { buildLocalizedMetadata, buildStructuredData } from '@/lib/seo';
import LandingPageClient from '@/components/LandingPageClient';

interface LocalePageProps {
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    return {};
  }
  return buildLocalizedMetadata(locale, `/${locale}`);
}

export default async function LocalePage({ params }: LocalePageProps) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const allTools = getAllTools();
  const webTools = getWebTools(allTools);
  const rawGithubRepos = getGithubRepos(allTools);
  const githubRepos = await enrichGithubRepos(rawGithubRepos);

  const enrichedMap = new Map(githubRepos.map((repo) => [repo.id, repo]));
  const mergedTools = allTools.map((item) => enrichedMap.get(item.id) ?? item);
  const featuredTools = mergedTools.filter((item) => item.featured);
  const jsonLd = buildStructuredData(locale, mergedTools, `/${locale}`);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPageClient
        key={locale}
        initialLocale={locale}
        webTools={webTools}
        githubRepos={githubRepos}
        featuredTools={featuredTools}
      />
    </>
  );
}
