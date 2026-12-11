import { Header } from '@/components/header';
import { Hero } from '@/components/hero';
import { ProductCatalog } from '@/components/product-catalog';
import { CategoryNav } from '@/components/category-nav';
import { AboutSection } from '@/components/about-section';
import { ContactSection } from '@/components/contact-section';
import { Footer } from '@/components/footer';
import { CartDrawer } from '@/components/cart-drawer';
import { CheckoutDialog } from '@/components/checkout-dialog';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <ProductCatalog />
        <CategoryNav />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutDialog />
    </div>
  );
}
