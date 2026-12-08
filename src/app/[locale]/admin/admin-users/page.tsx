import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { AdminUsersManagement } from './AdminUsersManagement';

export const metadata: Metadata = {
  title: 'Admin Users | Admin | coopperia.art',
  description: 'Manage staff accounts and permissions.',
};

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <AdminUsersManagement />
    </AdminLayout>
  );
}