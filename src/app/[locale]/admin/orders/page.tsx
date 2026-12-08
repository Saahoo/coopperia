import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { OrdersManagement } from './OrdersManagement';

export const metadata: Metadata = {
  title: 'Orders | Admin | coopperia.art',
  description: 'Manage orders.',
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <OrdersManagement />
    </AdminLayout>
  );
}