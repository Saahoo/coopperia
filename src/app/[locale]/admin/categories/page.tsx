import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { CategoriesManagement } from './CategoriesManagement';

export const metadata: Metadata = {
  title: 'Categories | Admin | coopperia.art',
  description: 'Manage categories.',
};

export default async function CategoriesPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');

  return (
    <AdminLayout>
      <CategoriesManagement />
    </AdminLayout>
  );
}