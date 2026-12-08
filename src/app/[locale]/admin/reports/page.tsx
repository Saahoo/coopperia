import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { ReportsManagement } from './ReportsManagement';

export const metadata: Metadata = {
  title: 'Reports | Admin | coopperia.art',
  description: 'Customer, inventory and sales reports.',
};

export default async function ReportsPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <ReportsManagement />
    </AdminLayout>
  );
}