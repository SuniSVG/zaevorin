import type { Metadata, Viewport } from 'next';
import { detectRequestLocale } from '@/lib/geo';
import { buildLocalizedMetadata, getSiteUrl } from '@/lib/seo';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';

const SITE_URL = getSiteUrl();

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...buildLocalizedMetadata('vi', '/'),
  title: {
    default: 'Ravishton – Tập đoàn Công nghệ & Hệ sinh thái Số',
    template: '%s | Ravishton',
  },
  applicationName: 'Ravishton',
  authors: [{ name: 'Ravishton', url: SITE_URL }],
  creator: 'Ravishton',
  publisher: 'Ravishton',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  category: 'technology',
  referrer: 'origin-when-cross-origin',
  formatDetection: { telephone: false, email: false, address: false },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = await detectRequestLocale();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
          >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 transition-colors duration-150 selection:bg-blue-600/15 selection:text-blue-700 dark:selection:bg-blue-500/25 dark:selection:text-blue-300"
      >
        {children}
      </body>
    </html>
  );
}
