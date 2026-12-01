import type { Metadata } from 'next';
import type { Locale } from './i18n';
import type { ToolItem } from './tools';

const FALLBACK_SITE_URL = 'https://zaevorin.com';

export function getSiteUrl(): string {
  const raw = process.env.APP_URL?.trim();
  if (!raw || raw === 'MY_APP_URL') {
    return FALLBACK_SITE_URL;
  }
  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export interface LocalizedSeoConfig {
  title: string;
  description: string;
  ogLocale: string;
  keywords: string[];
}

export const SEO_BY_LOCALE: Record<Locale, LocalizedSeoConfig> = {
  vi: {
    title: 'ZAEVORIN – Tập đoàn Công nghệ & Hệ sinh thái Số',
    description:
      'ZAEVORIN phát triển Sonnestra, TrafficGenX và kho mã nguồn mở TikTok Live: app đấu trường live, vẽ user comment, đi chùa online, đua xe tương tác, DJ bar, chatbot AI-LIVE.',
    ogLocale: 'vi_VN',
    keywords: [
      'ZAEVORIN',
      'Sonnestra',
      'TrafficGenX',
      'AI-LIVE',
      'công ty công nghệ',
      'hệ sinh thái công cụ số',
      'kiểm thử lưu lượng',
      'chatbot livestream VTuber',
      'mã nguồn mở',
      'app đấu trường live tiktok',
      'app vẽ user comment',
      'đi chùa online tiktok',
      'app đua xe tiktok tương tác',
      'app dj bar',
      'mã nguồn mở tiktok live',
    ],
  },
  en: {
    title: 'ZAEVORIN – Technology Holding & Digital Product Studio',
    description:
      'ZAEVORIN builds Sonnestra, TrafficGenX and open-source TikTok Live apps: arena battles, comment drawing, online temple visit, interactive racing, DJ bar and the AI-LIVE chatbot.',
    ogLocale: 'en_US',
    keywords: [
      'ZAEVORIN',
      'Sonnestra',
      'TrafficGenX',
      'AI-LIVE',
      'technology holding',
      'digital product studio',
      'web utilities',
      'load testing',
      'VTuber AI chatbot',
      'open source',
      'tiktok live arena app',
      'draw from comments app',
      'online temple visit tiktok',
      'interactive tiktok racing game',
      'dj bar app',
      'open source tiktok live',
    ],
  },
  zh: {
    title: 'ZAEVORIN – 数字产品母公司与开源技术生态',
    description:
      'ZAEVORIN 研发 Sonnestra、TrafficGenX 及开源 TikTok 直播应用：竞技场、评论绘画、线上拜庙、互动赛车、DJ Bar 与 AI-LIVE 聊天机器人。',
    ogLocale: 'zh_CN',
    keywords: [
      'ZAEVORIN',
      'Sonnestra',
      'TrafficGenX',
      'AI-LIVE',
      '数字产品母公司',
      '网页工具平台',
      '流量压测',
      'VTuber 直播机器人',
      '开源项目',
      'TikTok 直播竞技场',
      '评论绘画应用',
      '线上拜庙',
      'TikTok 互动赛车',
      'DJ Bar 应用',
    ],
  },
};

export function buildLocalizedMetadata(locale: Locale, canonicalPath: string): Metadata {
  const seo = SEO_BY_LOCALE[locale];
  const alternateOgLocales = (['vi', 'en', 'zh'] as const)
    .filter((l) => l !== locale)
    .map((l) => SEO_BY_LOCALE[l].ogLocale);

  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: {
      canonical: canonicalPath,
      languages: {
        vi: '/vi',
        en: '/en',
        zh: '/zh',
        'x-default': '/',
      },
    },
    openGraph: {
      type: 'website',
      url: canonicalPath,
      siteName: 'ZAEVORIN',
      title: seo.title,
      description: seo.description,
      locale: seo.ogLocale,
      alternateLocale: alternateOgLocales,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
    },
  };
}

export function buildStructuredData(locale: Locale, tools: ToolItem[], pagePath: string) {
  const siteUrl = getSiteUrl();
  const seo = SEO_BY_LOCALE[locale];
  const fullPageUrl = pagePath === '/' ? siteUrl : `${siteUrl}${pagePath}`;

  const getLocalizedDescription = (item: ToolItem) => {
    if (locale === 'zh' && item.descriptionZh) return item.descriptionZh;
    if (locale === 'en' && item.descriptionEn) return item.descriptionEn;
    return item.description;
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteUrl}/#organization`,
        name: 'ZAEVORIN',
        url: siteUrl,
        description: seo.description,
        sameAs: ['https://sonnestra.io.vn', 'https://trafficgenx.netlify.app', 'https://github.com/SuniSVG/AI-LIVE'],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: 'ZAEVORIN',
        publisher: { '@id': `${siteUrl}/#organization` },
        description: seo.description,
        inLanguage: ['vi', 'en', 'zh'],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${fullPageUrl}#webpage`,
        url: fullPageUrl,
        name: seo.title,
        description: seo.description,
        inLanguage: locale,
        isPartOf: { '@id': `${siteUrl}/#website` },
        about: { '@id': `${siteUrl}/#organization` },
        mainEntity: { '@id': `${siteUrl}/#itemlist` },
      },
      {
        '@type': 'ItemList',
        '@id': `${siteUrl}/#itemlist`,
        numberOfItems: tools.length,
        itemListElement: tools.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item:
            item.type !== 'web'
              ? {
                  '@type': 'SoftwareSourceCode',
                  name: item.name,
                  description: getLocalizedDescription(item),
                  url: item.url,
                  codeRepository: item.url,
                  ...(item.type === 'opensource' ? { isAccessibleForFree: true } : {}),
                  programmingLanguage: item.language ?? 'Unknown',
                  creator: { '@id': `${siteUrl}/#organization` },
                  ...(item.license ? { license: item.license } : {}),
                }
              : {
                  '@type': 'WebApplication',
                  name: item.name,
                  description: getLocalizedDescription(item),
                  url: item.url,
                  applicationCategory: 'UtilitiesApplication',
                  operatingSystem: 'All',
                  publisher: { '@id': `${siteUrl}/#organization` },
                  offers: {
                    '@type': 'Offer',
                    price: '0',
                    priceCurrency: 'USD',
                  },
                },
        })),
      },
    ],
  };
}
