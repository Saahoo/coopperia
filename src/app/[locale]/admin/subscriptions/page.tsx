import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { SubscriptionsManagement } from './SubscriptionsManagement';

export const metadata: Metadata = {
  title: 'Subscriptions | Admin | coopperia.art',
  description: 'Manage subscriptions.',
};

export default async function SubscriptionsPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <SubscriptionsManagement />
    </AdminLayout>
  );
}