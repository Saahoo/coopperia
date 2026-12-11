import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { WebsiteContentManagement } from './WebsiteContentManagement';

export const metadata: Metadata = {
  title: 'Edit Website | Admin | coopperia.art',
  description: 'Manage website content, images and links.',
};

export default async function ContentPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');

  return (
    <AdminLayout>
      <WebsiteContentManagement />
    </AdminLayout>
  );
}