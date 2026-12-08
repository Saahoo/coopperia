import { Metadata } from 'next';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { AuthForm } from '../AuthForm';

export const metadata: Metadata = {
  title: 'Login | My Account | coopperia.art',
  description: 'Sign in to your coopperia.art account.',
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 items-center justify-center bg-muted/30 px-4 py-12">
        <AuthForm mode="login" />
      </main>
      <Footer />
    </div>
  );
}