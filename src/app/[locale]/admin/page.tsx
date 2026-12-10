import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from './AdminLayout';
import { Dashboard } from './Dashboard';

export const metadata: Metadata = {
  title: 'Admin Dashboard | coopperia.art',
  description: 'Super Admin dashboard for managing the store.',
};

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect(`/${locale}/login?callbackUrl=${encodeURIComponent(`/${locale}/admin`)}`);
  }

  if ((user as any).role !== 'ADMIN') {
    redirect(`/${locale}/account`);
  }

  return (
    <AdminLayout>
      <Dashboard />
    </AdminLayout>
  );
}
