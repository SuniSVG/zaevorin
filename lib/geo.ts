import { cookies, headers } from 'next/headers';
import type { Locale } from './i18n';

export const LOCALE_COOKIE_NAME = 'ravishton-locale';
export const SUPPORTED_LOCALES: readonly Locale[] = ['vi', 'en', 'zh'] as const;

const CHINESE_COUNTRIES = new Set(['CN', 'TW', 'HK', 'MO']);

// Lightweight in-memory IP -> country cache for the Node.js server lifetime
const ipCountryCache = new Map<string, { country: string | null; expiresAt: number }>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

export function isSupportedLocale(value: string | undefined | null): value is Locale {
  return value === 'vi' || value === 'en' || value === 'zh';
}

export function mapCountryToLocale(countryCode: string | null | undefined): Locale | null {
  if (!countryCode) return null;
  const code = countryCode.trim().toUpperCase();
  if (!code || code === 'XX' || code === 'T1' || code === 'ZZ') return null;
  if (code === 'VN') return 'vi';
  if (CHINESE_COUNTRIES.has(code)) return 'zh';
  return 'en';
}

export function parseAcceptLanguage(headerValue: string | null | undefined): Locale | null {
  if (!headerValue) return null;
  const parts = headerValue
    .split(',')
    .map((part) => part.split(';')[0]?.trim().toLowerCase())
    .filter(Boolean);

  for (const tag of parts) {
    if (tag.startsWith('vi')) return 'vi';
    if (tag.startsWith('zh')) return 'zh';
    if (tag.startsWith('en')) return 'en';
  }
  return null;
}

function isPrivateOrLoopbackIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/, '').trim();
  if (
    !clean ||
    clean === '::1' ||
    clean === '127.0.0.1' ||
    clean.startsWith('10.') ||
    clean.startsWith('192.168.') ||
    clean.startsWith('fc') ||
    clean.startsWith('fd') ||
    clean.startsWith('fe80:')
  ) {
    return true;
  }
  if (clean.startsWith('172.')) {
    const secondOctet = Number(clean.split('.')[1]);
    if (secondOctet >= 16 && secondOctet <= 31) return true;
  }
  return false;
}

export function extractClientIp(hdrs: Headers): string | null {
  const candidates = [
    hdrs.get('cf-connecting-ip'),
    hdrs.get('true-client-ip'),
    hdrs.get('x-real-ip'),
    hdrs.get('x-forwarded-for')?.split(',')[0],
  ];

  for (const candidate of candidates) {
    const ip = candidate?.trim();
    if (ip && !isPrivateOrLoopbackIp(ip)) {
      return ip.replace(/^::ffff:/, '');
    }
  }
  return null;
}

export function extractCountryFromHeaders(hdrs: Headers): string | null {
  const directCountry =
    hdrs.get('cf-ipcountry') ??
    hdrs.get('x-vercel-ip-country') ??
    hdrs.get('x-appengine-country') ??
    hdrs.get('x-country-code') ??
    hdrs.get('x-nf-country');

  if (directCountry && directCountry.trim().length === 2) {
    return directCountry.trim().toUpperCase();
  }

  const nfGeo = hdrs.get('x-nf-geo');
  if (nfGeo) {
    try {
      const parsed = JSON.parse(nfGeo) as { country?: { code?: string } };
      if (parsed.country?.code) {
        return parsed.country.code.toUpperCase();
      }
    } catch {
      // Ignore malformed x-nf-geo header
    }
  }

  return null;
}

export async function lookupCountryByIp(ip: string): Promise<string | null> {
  const now = Date.now();
  const cached = ipCountryCache.get(ip);
  if (cached && cached.expiresAt > now) {
    return cached.country;
  }

  let detectedCountry: string | null = null;

  try {
    const res = await fetch(`https://api.country.is/${encodeURIComponent(ip)}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(1200),
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as { country?: string };
      if (data.country && data.country.length === 2) {
        detectedCountry = data.country.toUpperCase();
      }
    }
  } catch {
    // Fallback to second provider if first fails or times out
  }

  if (!detectedCountry) {
    try {
      const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/country/`, {
        signal: AbortSignal.timeout(1200),
        cache: 'no-store',
      });
      if (res.ok) {
        const text = (await res.text()).trim().toUpperCase();
        if (/^[A-Z]{2}$/.test(text)) {
          detectedCountry = text;
        }
      }
    } catch {
      // Ignore network/timeout failure
    }
  }

  if (ipCountryCache.size > 5000) {
    ipCountryCache.clear();
  }
  ipCountryCache.set(ip, {
    country: detectedCountry,
    expiresAt: now + CACHE_TTL_MS,
  });

  return detectedCountry;
}

export interface GeoLocaleResult {
  locale: Locale;
  country: string | null;
  source: 'route' | 'cookie' | 'geo-header' | 'ip-lookup' | 'accept-language' | 'default';
}

export async function detectRequestLocale(): Promise<GeoLocaleResult> {
  const hdrs = await headers();
  const routeLocale = hdrs.get('x-ravishton-locale');
  if (isSupportedLocale(routeLocale)) {
    return { locale: routeLocale, country: null, source: 'route' };
  }

  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  if (isSupportedLocale(cookieLocale)) {
    return { locale: cookieLocale, country: null, source: 'cookie' };
  }

  const headerCountry = extractCountryFromHeaders(hdrs);
  const headerLocale = mapCountryToLocale(headerCountry);
  if (headerLocale) {
    return { locale: headerLocale, country: headerCountry, source: 'geo-header' };
  }

  const clientIp = extractClientIp(hdrs);
  if (clientIp) {
    const ipCountry = await lookupCountryByIp(clientIp);
    const ipLocale = mapCountryToLocale(ipCountry);
    if (ipLocale) {
      return { locale: ipLocale, country: ipCountry, source: 'ip-lookup' };
    }
  }

  const acceptLocale = parseAcceptLanguage(hdrs.get('accept-language'));
  if (acceptLocale) {
    return { locale: acceptLocale, country: null, source: 'accept-language' };
  }

  return { locale: 'vi', country: null, source: 'default' };
}
