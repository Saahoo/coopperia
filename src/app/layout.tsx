import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Geist, Geist_Mono } from 'next/font/google';
import { Playfair_Display } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { SupabaseAuthProvider } from '@/lib/supabase/provider';
import { ThemeProvider } from 'next-themes';
import './globals.css';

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

export const metadata: Metadata = {
  title: 'coopperia.art — Handcrafted Copper Masterpieces | Sanatın Kullanışla Buluştuğu Yer',
  description: 'Discover our collection of handcrafted copper masterpieces. Showpieces, dinnerware, serving ware, and limited edition items crafted by master artisans. El yapımı bakır şaheserler koleksiyonumuzu keşfedin.',
  keywords: [
    'copper', 'bakır', 'handcrafted', 'el yapımı', 'art', 'sanat',
    'dinnerware', 'sofra takımı', 'serving ware', 'servis ürünleri',
    'showpieces', 'gösterimlikler', 'coopperia', 'İstanbul',
    'coppersmith', 'limited edition', 'sınırlı üretim'
  ],
  icons: {
    icon: 'https://z-cdn.chatglm.cn/z-ai/static/logo.svg',
  },
  openGraph: {
    title: 'coopperia.art — Handcrafted Copper Masterpieces',
    description: 'Where Art Meets Utility. Discover handcrafted copper masterpieces by master artisans in Istanbul.',
    siteName: 'coopperia.art',
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'tr_TR',
    images: [
      {
        url: 'https://placehold.co/1200x630/8b5e3c/ffffff?text=coopperia.art',
        width: 1200,
        height: 630,
        alt: 'coopperia.art — Handcrafted Copper Masterpieces',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'coopperia.art — Handcrafted Copper Masterpieces',
    description: 'Where Art Meets Utility. Discover handcrafted copper masterpieces.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = cookieStore.get('NEXT_LOCALE')?.value === 'tr' ? 'tr' : 'en';

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable} antialiased bg-background text-foreground`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <SupabaseAuthProvider>
            {children}
          </SupabaseAuthProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
