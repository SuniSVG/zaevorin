import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { detectRequestLocale } from '@/lib/geo';
import { buildLocalizedMetadata, getSiteUrl } from '@/lib/seo';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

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
    default: 'ZAEVORIN – Tập đoàn Công nghệ & Hệ sinh thái Số',
    template: '%s | ZAEVORIN',
  },
  applicationName: 'ZAEVORIN',
  authors: [{ name: 'ZAEVORIN', url: SITE_URL }],
  creator: 'ZAEVORIN',
  publisher: 'ZAEVORIN',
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
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = await detectRequestLocale();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${bricolage.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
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
