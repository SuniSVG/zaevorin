import { getAllTools, openHref } from '@/lib/tools';
import { getSiteUrl, SEO_BY_LOCALE } from '@/lib/seo';

// Plain-text site summary for LLM crawlers / AI search (see llmstxt.org).
export function GET() {
  const siteUrl = getSiteUrl();
  const tools = getAllTools();

  const lines = [
    '# Ravishton',
    '',
    `> ${SEO_BY_LOCALE.en.description}`,
    '',
    '## Language versions',
    `- Tiếng Việt: ${siteUrl}/vi`,
    `- English: ${siteUrl}/en`,
    `- 中文: ${siteUrl}/zh`,
    '',
    '## Tools and projects',
    ...tools.map((t) => {
      const link = t.paid ? `${siteUrl}${openHref(t)}` : t.url;
      return `- [${t.name}](${link}): ${t.descriptionEn ?? t.description}`;
    }),
    '',
    '## Sitemap',
    `- ${siteUrl}/sitemap.xml`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
