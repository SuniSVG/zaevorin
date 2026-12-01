import type { Metadata } from 'next';
import { getAllTools, getGithubRepos, getWebTools } from '@/lib/tools';
import { enrichGithubRepos } from '@/lib/github';
import { detectRequestLocale } from '@/lib/geo';
import { buildLocalizedMetadata, buildStructuredData } from '@/lib/seo';
import LandingPageClient from '@/components/LandingPageClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await detectRequestLocale();
  return buildLocalizedMetadata(locale, '/');
}

export default async function HomePage() {
  const [{ locale }, allTools] = await Promise.all([
    detectRequestLocale(),
    Promise.resolve(getAllTools()),
  ]);

  const webTools = getWebTools(allTools);
  const rawGithubRepos = getGithubRepos(allTools);
  const githubRepos = await enrichGithubRepos(rawGithubRepos);

  const enrichedMap = new Map(githubRepos.map((repo) => [repo.id, repo]));
  const mergedTools = allTools.map((item) => enrichedMap.get(item.id) ?? item);
  const featuredTools = mergedTools.filter((item) => item.featured);
  const jsonLd = buildStructuredData(locale, mergedTools, '/');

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
