import type { Metadata } from 'next';
import { Header } from '@/components/header';
import { AccountShell } from './AccountShell';
import enMessages from '@/messages/en.json';
import trMessages from '@/messages/tr.json';

function meta(messages: any, path: string): string {
  return path.split('.').reduce<any>((obj, key) => obj?.[key], messages) as string;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const messages = locale === 'tr' ? trMessages : enMessages;
  return {
    title: `${meta(messages, 'account.meta.title')} | coopperia.art`,
    description: meta(messages, 'account.meta.description'),
    robots: { index: false, follow: false },
  };
}

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30">
      <Header />
      <AccountShell>{children}</AccountShell>
    </div>
  );
}