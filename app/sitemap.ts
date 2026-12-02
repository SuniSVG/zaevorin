import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';
import { TOOL_CONTENT } from '@/lib/tool-content';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();

  const alternates = {
    languages: {
      vi: `${siteUrl}/vi`,
      en: `${siteUrl}/en`,
      zh: `${siteUrl}/zh`,
      'x-default': `${siteUrl}/`,
    },
  };

  const toolPages: MetadataRoute.Sitemap = Object.values(TOOL_CONTENT).flatMap((t) =>
    (['vi', 'en', 'zh'] as const).map((l) => ({
      url: `${siteUrl}/${l}/tools/${t.slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      alternates: {
        languages: Object.fromEntries(
          [
            ...(['vi', 'en', 'zh'] as const).map((x) => [x, `${siteUrl}/${x}/tools/${t.slug}`]),
            ['x-default', `${siteUrl}/vi/tools/${t.slug}`],
          ],
        ),
      },
    })),
  );

  return [
    ...toolPages,
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
      alternates,
    },
    {
      url: `${siteUrl}/vi`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates,
    },
    {
      url: `${siteUrl}/en`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates,
    },
    {
      url: `${siteUrl}/zh`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates,
    },
  ];
}
