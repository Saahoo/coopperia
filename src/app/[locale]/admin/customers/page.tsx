import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { CustomersManagement } from './CustomersManagement';

export const metadata: Metadata = {
  title: 'Customers | Admin | coopperia.art',
  description: 'Manage customers.',
};

export default async function CustomersPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <CustomersManagement />
    </AdminLayout>
  );
}