import { Metadata } from 'next';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { AdminLayout } from '../AdminLayout';
import { AuditLogManagement } from './AuditLogManagement';

export const metadata: Metadata = {
  title: 'Audit Log | Admin | coopperia.art',
  description: 'View audit logs.',
};

export default async function AuditLogPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/login');
  return (
    <AdminLayout>
      <AuditLogManagement />
    </AdminLayout>
  );
}