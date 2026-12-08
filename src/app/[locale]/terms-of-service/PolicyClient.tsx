'use client';

import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { motion } from 'framer-motion';
import { ChevronDown, Shield, FileText, User, Lock, Globe, Mail, Truck, RotateCcw, Clock, CheckCircle, Gavel, Handshake, Scale } from 'lucide-react';
import { useState } from 'react';

interface PolicyClientProps {
  locale: 'en' | 'tr';
  policyType: 'privacyPolicy' | 'termsOfService';
  pageTitle: string;
  pageSubtitle: string;
}

export function PolicyClient({ locale, policyType, pageTitle, pageSubtitle }: PolicyClientProps) {
  const { setActiveSection } = useStore();
  const t = (key: string) => getT(locale, `${policyType}.${key}`);

  const sections = [
    {
      id: 'introduction',
      icon: FileText,
      titleKey: 'sections.introduction.title',
      contentKey: 'sections.introduction.content',
    },
    {
      id: 'agreement',
      icon: Handshake,
      titleKey: 'sections.agreement.title',
      contentKey: 'sections.agreement.content',
    },
    {
      id: 'orders',
      icon: Gavel,
      titleKey: 'sections.orders.title',
      contentKey: 'sections.orders.content',
    },
    {
      id: 'payment',
      icon: Shield,
      titleKey: 'sections.payment.title',
      contentKey: 'sections.payment.content',
    },
    {
      id: 'shipping',
      icon: Truck,
      titleKey: 'sections.shipping.title',
      contentKey: 'sections.shipping.content',
    },
    {
      id: 'returns',
      icon: RotateCcw,
      titleKey: 'sections.returns.title',
      contentKey: 'sections.returns.content',
    },
    {
      id: 'intellectualProperty',
      icon: Scale,
      titleKey: 'sections.intellectualProperty.title',
      contentKey: 'sections.intellectualProperty.content',
    },
    {
      id: 'warranty',
      icon: Shield,
      titleKey: 'sections.warranty.title',
      contentKey: 'sections.warranty.content',
    },
    {
      id: 'liability',
      icon: Gavel,
      titleKey: 'sections.liability.title',
      contentKey: 'sections.liability.content',
    },
    {
      id: 'governingLaw',
      icon: Scale,
      titleKey: 'sections.governingLaw.title',
      contentKey: 'sections.governingLaw.content',
    },
    {
      id: 'changes',
      icon: FileText,
      titleKey: 'sections.changes.title',
      contentKey: 'sections.changes.content',
    },
    {
      id: 'contact',
      icon: Mail,
      titleKey: 'sections.contact.title',
      contentKey: 'sections.contact.content',
      isContact: true,
    },
  ];

  const scrollToContact = () => {
    setActiveSection('contact');
  };

  const effectiveDate = new Date().toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <section id={policyType} className="py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="font-playfair text-4xl font-bold sm:text-5xl">
            {t(pageTitle)}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            {t(pageSubtitle)}
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            {t('effectiveDate')} {effectiveDate}
          </p>
        </motion.div>

        <div className="space-y-8">
          {sections.map((section, sectionIndex) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: sectionIndex * 0.05 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <section.icon className="h-5 w-5 text-primary" />
                </div>
                <h2 className="font-playfair text-xl font-bold">{t(section.titleKey)}</h2>
              </div>

              <div className="prose prose-muted max-w-none">
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {t(section.contentKey)}
                </p>
              </div>
            </motion.div>
          ))}

          {/* Contact CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-16 rounded-xl bg-gradient-to-r from-primary to-primary/80 p-8 sm:p-12 text-center text-white"
          >
            <h2 className="font-playfair text-3xl font-bold mb-4">
              {t('contactCta.title')}
            </h2>
            <p className="text-white/90 mb-6 max-w-xl mx-auto">
              {t('contactCta.desc')}
            </p>
            <button
              onClick={scrollToContact}
              className="inline-flex items-center gap-2 bg-white text-primary hover:bg-white/90 font-semibold px-6 py-3 rounded-lg transition-colors"
            >
              {t('contactCta.button')}
              <ChevronDown className="h-4 w-4" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}