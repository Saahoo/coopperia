import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { SettingsManagement } from './SettingsManagement';

export const metadata: Metadata = {
  title: 'Settings | Admin | coopperia.art',
  description: 'Manage settings.',
};

export default async function SettingsPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <SettingsManagement />
    </AdminLayout>
  );
}