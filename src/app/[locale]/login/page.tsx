import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = {
  title: 'Admin Login | coopperia.art',
  description: 'Super Admin sign in',
};

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await auth();

  if (session) {
    // Admins land on the dashboard; regular members are sent to their account.
    // Keep the locale prefix so we never bounce through the unprefixed /login.
    redirect((session.user as any).role === 'ADMIN' ? `/${locale}/admin` : `/${locale}/account`);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <LoginForm />
      </div>
    </div>
  );
}