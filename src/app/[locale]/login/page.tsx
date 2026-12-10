import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = {
  title: 'Admin Login | coopperia.art',
  description: 'Super Admin sign in',
};

export default async function LoginPage() {
  const session = await auth();
  if (session?.user.role === 'ADMIN') redirect('/admin');

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <LoginForm />
      </div>
    </div>
  );
}