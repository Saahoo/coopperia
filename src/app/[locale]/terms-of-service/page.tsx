import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PolicyClient } from './PolicyClient';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'termsOfService' });
  
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function TermsOfServicePage({ params }: Props) {
  const { locale } = await params;
  
  if (locale !== 'en' && locale !== 'tr') {
    notFound();
  }
  
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PolicyClient 
          locale={locale} 
          policyType="termsOfService"
          pageTitle="termsOfService.pageTitle"
          pageSubtitle="termsOfService.pageSubtitle"
        />
      </main>
      <Footer />
    </div>
  );
}