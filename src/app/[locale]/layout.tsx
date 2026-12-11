import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Playfair_Display } from 'next/font/google';
import '../globals.css';
import { Toaster } from '@/components/ui/sonner';
import { ContentProvider } from '@/lib/content-context';
import { getPublishedContent } from '@/lib/content';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const playfairDisplay = Playfair_Display({
  variable: '--font-playfair-display',
  subsets: ['latin'],
  display: 'swap',
});

const DEFAULT_TITLE = 'coopperia.art — Handcrafted Copper Masterpieces';
const DEFAULT_DESCRIPTION =
  'Discover our collection of handcrafted copper masterpieces. Showpieces, dinnerware, serving ware, and limited edition items crafted by master artisans. El yapımı bakır şaheserler koleksiyonumuzu keşfedin.';
const DEFAULT_KEYWORDS = 'copper art, handcrafted, Istanbul, home decor, ceramics';
const DEFAULT_OG_IMAGE = 'https://placehold.co/1200x630/8b5e3c/ffffff?text=coopperia.art';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  let content: Record<string, string> = {};
  try {
    content = await getPublishedContent(locale as 'en' | 'tr');
  } catch {
    // Metadata still works from static fallbacks when the database is unavailable.
  }

  const title = content['seo.siteTitle'] || DEFAULT_TITLE;
  const description = content['seo.siteDescription'] || DEFAULT_DESCRIPTION;
  const keywords = (content['seo.keywords'] || DEFAULT_KEYWORDS)
    .split(',')
    .map((keyword) => keyword.trim())
    .filter(Boolean);
  const ogTitle = content['seo.ogTitle'] || DEFAULT_TITLE;
  const ogDescription = content['seo.ogDescription'] || description;
  const twitterTitle = content['seo.twitterTitle'] || DEFAULT_TITLE;
  const twitterDescription = content['seo.twitterDescription'] || description;
  const rawOgImage = content['seo.ogImage'] || DEFAULT_OG_IMAGE;
  const ogImage = rawOgImage.startsWith('http') ? rawOgImage : `https://coopperia.art${rawOgImage.startsWith('/') ? rawOgImage : `/${rawOgImage}`}`;

  return {
    title,
    description,
    keywords,
    icons: {
      icon: 'https://z-cdn.chatglm.cn/z-ai/static/logo.svg',
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      siteName: 'coopperia.art',
      type: 'website',
      locale: locale === 'tr' ? 'tr_TR' : 'en_US',
      alternateLocale: locale === 'tr' ? 'en_US' : 'tr_TR',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: twitterTitle,
      description: twitterDescription,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  let initialContent: Record<string, string> = {};

  try {
    initialContent = await getPublishedContent(locale as 'en' | 'tr');
  } catch (error) {
    console.error('Unable to load website content:', error);
  }

  return (
    <ContentProvider initialContent={initialContent}>
      {children}
    </ContentProvider>
  );
}