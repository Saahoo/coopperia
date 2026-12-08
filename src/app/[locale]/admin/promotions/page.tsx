import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { PromotionsManagement } from './PromotionsManagement';

export const metadata: Metadata = {
  title: 'Promotions | Admin | coopperia.art',
  description: 'Manage promotions and discount codes.',
};

export default async function PromotionsPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <PromotionsManagement />
    </AdminLayout>
  );
}