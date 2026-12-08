'use client';

import { Header } from '@/components/header';
import { Hero } from '@/components/hero';
import { PromotionBanner } from '@/components/promotion-banner';
import { CategoryShowcase } from '@/components/category-showcase';
import { ProductCatalog } from '@/components/product-catalog';
import { AboutSection } from '@/components/about-section';
import { ContactSection } from '@/components/contact-section';
import { Footer } from '@/components/footer';
import { CartDrawer } from '@/components/cart-drawer';
import { ProductDetailClient } from '@/app/[locale]/product/[slug]/ProductDetailClient';
import { CheckoutDialog } from '@/components/checkout-dialog';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';

export default function HomePage() {
  const { selectedProduct } = useStore();
  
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
      {selectedProduct && (
        <ProductDetailClient
                  product={selectedProduct}
                  relatedProducts={[]}
                />
      )}
      <CheckoutDialog />
    </div>
  );
}