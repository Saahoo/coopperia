import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { ProductsManagement } from '../ProductsManagement';

export const metadata: Metadata = {
  title: 'Products | Admin | coopperia.art',
  description: 'Manage products.',
};

export default async function ProductsPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');

  return (
    <AdminLayout>
      <ProductsManagement />
    </AdminLayout>
  );
}