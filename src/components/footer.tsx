'use client';

import Link from 'next/link';
import { useStore } from '@/lib/store';
import { t } from '@/i18n';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Instagram, Facebook, Twitter, Mail, LogIn, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useState } from 'react';

export function Footer() {
  const { locale } = useStore();
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const scrollToSection = (section: string) => {
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="mt-auto bg-[#1f1a17] text-[#e8ddd0]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 py-12 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand column */}
          <div className="space-y-4">
            <a
              href={`/${locale}`}
              className="font-playfair text-2xl font-bold text-[#e8ddd0] hover:text-primary transition-colors"
            >
              coopperia<span className="text-primary">.art</span>
            </a>
            <p className="font-playfair text-sm italic text-[#b8a898]">
              {t(locale, 'footer.tagline')}
            </p>
            <p className="text-sm text-[#a89888]">
              {t(locale, 'footer.description')}
            </p>
            <div className="flex gap-3 pt-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-full text-[#a89888] hover:bg-[#2d2621] hover:text-primary min-w-[44px] min-h-[44px]"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-full text-[#a89888] hover:bg-[#2d2621] hover:text-primary min-w-[44px] min-h-[44px]"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-full text-[#a89888] hover:bg-[#2d2621] hover:text-primary min-w-[44px] min-h-[44px]"
                aria-label="Twitter"
              >
                <Twitter className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-full text-[#a89888] hover:bg-[#2d2621] hover:text-primary min-w-[44px] min-h-[44px]"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-[#c8b8a8]">
              {t(locale, 'footer.quickLinks')}
            </h3>
            <ul className="space-y-2.5">
              {[
                { key: 'home', href: `/${locale}` },
                { key: 'shop', href: `/${locale}/shop` },
                { key: 'about', href: `/${locale}/about` },
              ].map((item) => (
                <li key={item.key}>
                  <a
                    href={item.href}
                    className="text-sm text-[#a89888] transition-colors hover:text-primary min-h-[32px] block"
                  >
                    {t(locale, `nav.${item.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-[#c8b8a8]">
              {t(locale, 'footer.customerService')}
            </h3>
            <ul className="space-y-2.5">
              {[
                { key: 'faq', href: `/${locale}/faq` },
                { key: 'shippingReturns', href: `/${locale}/shipping-returns` },
                { key: 'privacyPolicy', href: `/${locale}/privacy-policy` },
                { key: 'termsOfService', href: `/${locale}/terms-of-service` },
                { key: 'contactUs', href: `/${locale}/contact` },
              ].map((item) => (
                <li key={item.key}>
                  <a
                    href={item.href}
                    className="text-sm text-[#a89888] transition-colors hover:text-primary min-h-[32px] block"
                  >
                    {t(locale, `footer.${item.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-[#c8b8a8]">
              {t(locale, 'footer.account')}
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href={`/${locale}/account/login`}
                  className="flex items-center gap-2 text-sm text-[#a89888] transition-colors hover:text-primary min-h-[32px]"
                >
                  <LogIn className="h-4 w-4" />
                  {t(locale, 'footer.login')}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/account/register`}
                  className="flex items-center gap-2 text-sm text-[#a89888] transition-colors hover:text-primary min-h-[32px]"
                >
                  <UserPlus className="h-4 w-4" />
                  {t(locale, 'footer.register')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-[#c8b8a8]">
              {t(locale, 'footer.newsletter')}
            </h3>
            <p className="mb-3 text-sm text-[#a89888]">
              {t(locale, 'footer.newsletterDesc')}
            </p>
            <div className="flex gap-2">
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t(locale, 'footer.emailPlaceholder')}
                className="h-11 flex-1 border-[#3d3530] bg-[#2d2621] text-[#e8ddd0] placeholder:text-[#7a6a5a] focus-visible:ring-primary"
              />
              <Button
                className="bg-primary hover:bg-primary/90 text-primary-foreground h-11 min-w-[44px]"
                disabled={subscribing}
                onClick={async () => {
                  if (!email.trim()) return;
                  setSubscribing(true);
                  try {
                    const res = await fetch('/api/newsletter', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email }),
                    });
                    if (res.ok) {
                      toast.success(t(locale, 'toast.subscribed'));
                      setEmail('');
                    } else {
                      toast.error(t(locale, 'toast.subscribeFailed'));
                    }
                  } catch {
                    toast.error(t(locale, 'toast.subscribeFailed'));
                  } finally {
                    setSubscribing(false);
                  }
                }}
              >
                {t(locale, 'footer.subscribe')}
              </Button>
            </div>
          </div>
        </div>

        <Separator className="bg-[#3d3530]" />

        <div className="flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
          <p className="text-xs text-[#7a6a5a]">
            © {new Date().getFullYear()} coopperia.art.{' '}
            {t(locale, 'footer.allRightsReserved')}
          </p>
          <p className="text-xs text-[#7a6a5a]">
            {t(locale, 'footer.followUs')}
          </p>
        </div>
      </div>
    </footer>
  );
}
