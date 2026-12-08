import { Metadata } from 'next';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { AuthForm } from '../AuthForm';

export const metadata: Metadata = {
  title: 'Register | My Account | coopperia.art',
  description: 'Create a coopperia.art account.',
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 items-center justify-center bg-muted/30 px-4 py-12">
        <AuthForm mode="register" />
      </main>
      <Footer />
    </div>
  );
}