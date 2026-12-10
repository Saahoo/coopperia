import { Header } from '@/components/header';
import { Hero } from '@/components/hero';
import { PromotionBanner } from '@/components/promotion-banner';
import { CategoryShowcase } from '@/components/category-showcase';
import { ProductCatalog } from '@/components/product-catalog';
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
        <PromotionBanner />
        <CategoryShowcase />
        <ProductCatalog />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutDialog />
    </div>
  );
}