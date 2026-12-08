import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { EmailTemplatesManagement } from './EmailTemplatesManagement';

export const metadata: Metadata = {
  title: 'Email Templates | Admin | coopperia.art',
  description: 'Manage email notification templates.',
};

export default async function EmailTemplatesPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <EmailTemplatesManagement />
    </AdminLayout>
  );
}