import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from './AdminLayout';
import { Dashboard } from './Dashboard';

export const metadata: Metadata = {
  title: 'Admin Dashboard | coopperia.art',
  description: 'Super Admin dashboard for managing the store.',
};

export default async function AdminPage() {
  const session = await auth();

  if (!session || (session.user as any).role !== 'ADMIN') {
    redirect('/login');
  }

  return (
    <AdminLayout>
      <Dashboard />
    </AdminLayout>
  );
}
