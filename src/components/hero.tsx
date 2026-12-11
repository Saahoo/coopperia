'use client';

import { useStore } from '@/lib/store';
import { useC, useCImage } from '@/lib/content-context';
import { Button } from '@/components/ui/button';
import { ArrowRight, ChevronDown, Award } from 'lucide-react';
import { motion } from 'framer-motion';

export function Hero() {
  const { locale } = useStore();
  const ctaLink = useC(locale, 'home.hero.ctaLink', '', '/shop');
  const secondarySection = useC(locale, 'home.hero.ctaSecondarySection', '', 'about');
  const heroImage = useCImage(locale, 'home.hero.image');
  const heroImageOpacity = Number(useC(locale, 'home.hero.imageOpacity', '', '0.35')) || 0.35;
  const heroTitle = useC(locale, 'home.hero.title', 'hero.title');
  const heroSubtitle = useC(locale, 'home.hero.subtitle', 'hero.subtitle');
  const ctaLabel = useC(locale, 'home.hero.ctaLabel', 'hero.cta');
  const ctaSecondaryLabel = useC(locale, 'home.hero.ctaSecondaryLabel', 'hero.ctaSecondary');
  const badgeText = useC(locale, 'home.hero.badgeText', 'hero.artisanBadge');
  const badgeSubtext = useC(locale, 'home.hero.badgeSubtext', 'hero.since');
  const scrollLabel = useC(locale, 'home.hero.scrollLabel', 'hero.scroll');
  const withLocale = (href: string) =>
    /^https?:\/\//i.test(href)
      ? href
      : `/${locale}${href.startsWith('/') ? href : `/${href}`}`;

  const scrollToSection = (section: string) => {
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden"
    >
      {/* Sophisticated multi-stop copper gradient background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, #1a0f0a 0%, #2a1810 8%, #3d2218 18%, #5c3520 30%, #7a4a2e 42%, #9b6b42 54%, #b8845a 64%, #c49568 72%, #d4a878 80%, #e0bf94 88%, #ecd4b0 94%, #f5e6d0 100%)',
        }}
      />

      {heroImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: Math.max(0, Math.min(1, heroImageOpacity)) }}
        />
      )}

      {/* CSS-only shimmer/particle effect overlay */}
      <div className="absolute inset-0 hero-shimmer" />

      {/* Animated floating particles (CSS-only) */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="hero-particle hero-particle-1" />
        <div className="hero-particle hero-particle-2" />
        <div className="hero-particle hero-particle-3" />
        <div className="hero-particle hero-particle-4" />
        <div className="hero-particle hero-particle-5" />
        <div className="hero-particle hero-particle-6" />
      </div>

      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 bg-black/35" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-24 sm:pb-20 sm:pt-32 lg:pb-24 lg:pt-40">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="max-w-2xl"
        >
          <h1 className="font-playfair text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            {heroTitle}
          </h1>
          <p className="mt-6 text-lg text-white/80 sm:text-xl">
            {heroSubtitle}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="bg-white text-[#4a2a1a] hover:bg-white/90 font-semibold min-h-[48px] text-base"
            >
              <a href={withLocale(ctaLink || '/shop')}>
                {ctaLabel}
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/40 text-white hover:bg-white/10 hover:text-white font-semibold min-h-[48px] text-base"
              onClick={() => scrollToSection(secondarySection || 'about')}
            >
              {ctaSecondaryLabel}
            </Button>
          </div>

          {/* Artisan Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
            className="mt-8 flex items-center gap-2.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur-sm">
              <Award className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <p className="text-sm font-medium text-white/90">
                {badgeText}
              </p>
              <p className="text-xs text-white/50">
                {badgeSubtext}
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 sm:bottom-8"
        >
          <span className="text-xs uppercase tracking-widest text-white/40">
            {scrollLabel}
          </span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-5 w-5 text-white/50" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
