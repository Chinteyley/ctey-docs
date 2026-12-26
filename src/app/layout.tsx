import '@/app/global.css';
import '@/components/kitten/kitten.css';
import { RootProvider } from 'fumadocs-ui/provider/next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { WebsiteJsonLd, PersonJsonLd } from '@/components/JsonLd';
import { SiteFooter } from '@/components/kitten/SiteFooter';
import { SiteHeader } from '@/components/kitten/SiteHeader';
import { Analytics } from '@vercel/analytics/next';
import { BRAND_HOME_URL, SITE_KEYWORDS, SITE_URL } from '@/lib/site';

// Latin subsets, self-hosted. The Google versions of these families ship hundreds of Japanese slices.
const dela = localFont({ src: './fonts/dela-gothic-one-latin.woff2', weight: '400', variable: '--font-dela' });
const zen = localFont({
  src: [
    { path: './fonts/zen-kaku-gothic-new-500-latin.woff2', weight: '500' },
    { path: './fonts/zen-kaku-gothic-new-700-latin.woff2', weight: '700' },
  ],
  variable: '--font-zen',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#86c8ff' },
    { media: '(prefers-color-scheme: dark)', color: '#16224f' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: '%s | Chintey',
    default: 'Chintey - Software Developer',
  },
  description:
    'Project docs for Chintey: TypeScript, Next.js, React, and macOS work, plus live product links.',
  keywords: [...SITE_KEYWORDS],
  authors: [
    {
      name: 'Chintey',
      url: BRAND_HOME_URL,
    },
  ],
  creator: 'Chintey',
  publisher: 'Chintey',
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
    googleBot: 'index, follow',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Chintey',
    images: [
      {
        url: `${SITE_URL}/og/image.png`,
        width: 1200,
        height: 630,
        alt: 'Chintey project docs',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@kimteyley',
    images: [
      {
        url: `${SITE_URL}/og/image.png`,
        width: 1200,
        height: 630,
        alt: 'Chintey project docs',
      },
    ],
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=favicon1' },
      { url: '/favicon-16x16.png?v=favicon1', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png?v=favicon1', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png?v=favicon1', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
  alternates: {
    canonical: SITE_URL,
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${dela.variable} ${zen.variable}`} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <RootProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </RootProvider>
        <WebsiteJsonLd />
        <PersonJsonLd />
        <Analytics />
      </body>
    </html>
  );
}
