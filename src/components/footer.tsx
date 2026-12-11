'use client';

import Link from 'next/link';
import { useStore } from '@/lib/store';
import { t } from '@/i18n';
import { useC } from '@/lib/content-context';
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

  const brandName = useC(locale, 'navigation.footer.brandName', '', 'coopperia.art');
  const tagline = useC(locale, 'navigation.footer.tagline', 'footer.tagline');
  const description = useC(locale, 'navigation.footer.description', 'footer.description');
  const quickLinksTitle = useC(locale, 'navigation.footer.quickLinksTitle', 'footer.quickLinks');
  const customerServiceTitle = useC(
    locale,
    'navigation.footer.customerServiceTitle',
    'footer.customerService',
  );
  const accountTitle = useC(locale, 'navigation.footer.accountTitle', 'footer.account');
  const newsletterTitle = useC(locale, 'navigation.footer.newsletterTitle', 'footer.newsletter');
  const newsletterDesc = useC(
    locale,
    'navigation.footer.newsletterDesc',
    'footer.newsletterDesc',
  );
  const emailPlaceholder = useC(
    locale,
    'navigation.footer.emailPlaceholder',
    'footer.emailPlaceholder',
  );
  const subscribeLabel = useC(locale, 'navigation.footer.subscribeLabel', 'footer.subscribe');
  const loginLabel = useC(locale, 'navigation.footer.loginLabel', 'footer.login');
  const registerLabel = useC(locale, 'navigation.footer.registerLabel', 'footer.register');
  const homeLabel = useC(locale, 'navigation.footer.footerHomeLabel', 'footer.home');
  const shopLabel = useC(locale, 'navigation.footer.footerShopLabel', 'footer.products');
  const aboutLabel = useC(locale, 'navigation.footer.footerAboutLabel', 'footer.about');
  const faqLabel = useC(locale, 'navigation.footer.footerFaqLabel', 'footer.faq');
  const shippingReturnsLabel = useC(
    locale,
    'navigation.footer.footerShippingReturnsLabel',
    'footer.shippingReturns',
  );
  const privacyPolicyLabel = useC(
    locale,
    'navigation.footer.footerPrivacyPolicyLabel',
    'footer.privacyPolicy',
  );
  const termsOfServiceLabel = useC(
    locale,
    'navigation.footer.footerTermsOfServiceLabel',
    'footer.termsOfService',
  );
  const contactUsLabel = useC(locale, 'navigation.footer.footerContactUsLabel', 'footer.contactUs');
  const allRightsReserved = useC(
    locale,
    'navigation.footer.allRightsReserved',
    'footer.allRightsReserved',
  );
  const followUs = useC(locale, 'navigation.footer.followUs', 'footer.followUs');
  const socialInstagram = useC(locale, 'navigation.footer.socialInstagram', '', 'https://instagram.com/');
  const socialFacebook = useC(locale, 'navigation.footer.socialFacebook', '', 'https://facebook.com/');
  const socialTwitter = useC(locale, 'navigation.footer.socialTwitter', '', 'https://twitter.com/');
  const socialEmail = useC(locale, 'navigation.footer.socialEmail', '', 'mailto:hello@coopperia.art');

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
              {brandName}
            </a>
            <p className="font-playfair text-sm italic text-[#b8a898]">
              {tagline}
            </p>
            <p className="text-sm text-[#a89888]">
              {description}
            </p>
            <div className="flex gap-3 pt-2">
              <a
                href={socialInstagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#a89888] transition-colors hover:bg-[#2d2621] hover:text-primary min-w-[44px] min-h-[44px]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={socialFacebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#a89888] transition-colors hover:bg-[#2d2621] hover:text-primary min-w-[44px] min-h-[44px]"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={socialTwitter}
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#a89888] transition-colors hover:bg-[#2d2621] hover:text-primary min-w-[44px] min-h-[44px]"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href={socialEmail}
                aria-label="Email"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#a89888] transition-colors hover:bg-[#2d2621] hover:text-primary min-w-[44px] min-h-[44px]"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-[#c8b8a8]">
              {quickLinksTitle}
            </h3>
            <ul className="space-y-2.5">
              {[
                { key: 'home', href: `/${locale}`, label: homeLabel },
                { key: 'shop', href: `/${locale}/shop`, label: shopLabel },
                { key: 'about', href: `/${locale}/about`, label: aboutLabel },
              ].map((item) => (
                <li key={item.key}>
                  <a
                    href={item.href}
                    className="text-sm text-[#a89888] transition-colors hover:text-primary min-h-[32px] block"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-[#c8b8a8]">
              {customerServiceTitle}
            </h3>
            <ul className="space-y-2.5">
              {[
                { key: 'faq', href: `/${locale}/faq`, label: faqLabel },
                {
                  key: 'shippingReturns',
                  href: `/${locale}/shipping-returns`,
                  label: shippingReturnsLabel,
                },
                {
                  key: 'privacyPolicy',
                  href: `/${locale}/privacy-policy`,
                  label: privacyPolicyLabel,
                },
                {
                  key: 'termsOfService',
                  href: `/${locale}/terms-of-service`,
                  label: termsOfServiceLabel,
                },
                { key: 'contactUs', href: `/${locale}/contact`, label: contactUsLabel },
              ].map((item) => (
                <li key={item.key}>
                  <a
                    href={item.href}
                    className="text-sm text-[#a89888] transition-colors hover:text-primary min-h-[32px] block"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-[#c8b8a8]">
              {accountTitle}
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href={`/${locale}/account/login`}
                  className="flex items-center gap-2 text-sm text-[#a89888] transition-colors hover:text-primary min-h-[32px]"
                >
                  <LogIn className="h-4 w-4" />
                  {loginLabel}
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/account/register`}
                  className="flex items-center gap-2 text-sm text-[#a89888] transition-colors hover:text-primary min-h-[32px]"
                >
                  <UserPlus className="h-4 w-4" />
                  {registerLabel}
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-[#c8b8a8]">
              {newsletterTitle}
            </h3>
            <p className="mb-3 text-sm text-[#a89888]">
              {newsletterDesc}
            </p>
            <div className="flex gap-2">
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={emailPlaceholder}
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
                {subscribeLabel}
              </Button>
            </div>
          </div>
        </div>

        <Separator className="bg-[#3d3530]" />

        <div className="flex flex-col items-center justify-between gap-4 py-6 sm:flex-row">
          <p className="text-xs text-[#7a6a5a]">
            © {new Date().getFullYear()} {brandName}.{' '}
            {allRightsReserved}
          </p>
          <p className="text-xs text-[#7a6a5a]">
            {followUs}
          </p>
        </div>
      </div>
    </footer>
  );
}
