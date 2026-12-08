import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { PostsManagement } from './PostsManagement';

export const metadata: Metadata = {
  title: 'Posts | Admin | coopperia.art',
  description: 'Manage posts and content.',
};

export default async function PostsPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <PostsManagement />
    </AdminLayout>
  );
}