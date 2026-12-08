import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { BackupsManagement } from './BackupsManagement';

export const metadata: Metadata = {
  title: 'Backups | Admin | coopperia.art',
  description: 'Database backups and restore.',
};

export default async function BackupsPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <BackupsManagement />
    </AdminLayout>
  );
}