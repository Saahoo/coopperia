'use client';

import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { motion } from 'framer-motion';
import { ChevronDown, CheckCircle, Truck, Shield, RotateCcw, Clock } from 'lucide-react';
import { useState } from 'react';

interface ShippingReturnsClientProps {
  locale: 'en' | 'tr';
}

export function ShippingReturnsClient({ locale }: ShippingReturnsClientProps) {
  const { setActiveSection } = useStore();
  const t = (key: string) => getT(locale, `shippingReturns.${key}`);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  const sections = [
    {
      id: 'shipping',
      icon: Truck,
      titleKey: 'shipping.title',
      items: [
        { titleKey: 'shipping.domestic.title', descKey: 'shipping.domestic.desc' },
        { titleKey: 'shipping.international.title', descKey: 'shipping.international.desc' },
        { titleKey: 'shipping.free.title', descKey: 'shipping.free.desc' },
        { titleKey: 'shipping.processing.title', descKey: 'shipping.processing.desc' },
      ],
    },
    {
      id: 'delivery',
      icon: Clock,
      titleKey: 'delivery.title',
      items: [
        { titleKey: 'delivery.times.title', descKey: 'delivery.times.desc' },
        { titleKey: 'shipping.tracking.title', descKey: 'shipping.tracking.desc' },
        { titleKey: 'delivery.issues.title', descKey: 'delivery.issues.desc' },
      ],
    },
    {
      id: 'returns',
      icon: RotateCcw,
      titleKey: 'returns.title',
      items: [
        { titleKey: 'returns.policy.title', descKey: 'returns.policy.desc' },
        { titleKey: 'returns.condition.title', descKey: 'returns.condition.desc' },
        { titleKey: 'returns.process.title', descKey: 'returns.process.desc' },
        { titleKey: 'returns.refund.title', descKey: 'returns.refund.desc' },
      ],
    },
    {
      id: 'exchanges',
      icon: Shield,
      titleKey: 'exchanges.title',
      items: [
        { titleKey: 'exchanges.policy.title', descKey: 'exchanges.policy.desc' },
        { titleKey: 'exchanges.process.title', descKey: 'exchanges.process.desc' },
      ],
    },
    {
      id: 'damaged',
      icon: CheckCircle,
      titleKey: 'damaged.title',
      items: [
        { titleKey: 'damaged.reporting.title', descKey: 'damaged.reporting.desc' },
        { titleKey: 'damaged.replacement.title', descKey: 'damaged.replacement.desc' },
      ],
    },
  ];

  const scrollToContact = () => {
    setActiveSection('contact');
  };

  return (
    <section id="shipping-returns" className="py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="font-playfair text-4xl font-bold sm:text-5xl">
            {t('pageTitle')}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('pageSubtitle')}
          </p>
        </motion.div>

        <div className="space-y-8">
          {sections.map((section, sectionIndex) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: sectionIndex * 0.1 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <section.icon className="h-6 w-6 text-primary" />
                </div>
                <h2 className="font-playfair text-2xl font-bold">{t(section.titleKey)}</h2>
              </div>

              <div className="space-y-4">
                {section.items.map((item, itemIndex) => (
                  <motion.div
                    key={item.titleKey}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: sectionIndex * 0.1 + itemIndex * 0.05 }}
                    className="group rounded-lg border border-border bg-card p-6 transition-all hover:shadow-md"
                  >
                    <h3 className="font-semibold text-lg mb-2">{t(item.titleKey)}</h3>
                    <p className="text-muted-foreground leading-relaxed">{t(item.descKey)}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}

          {/* FAQ Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.6 }}
            id="faq"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h2 className="font-playfair text-2xl font-bold">{t('faq.title')}</h2>
            </div>

            <div className="space-y-4">
              {faqItems.map((faq, index) => (
                <FAQItem
                  key={index}
                  question={t(`faq.${index}.question`)}
                  answer={t(`faq.${index}.answer`)}
                  index={index}
                />
              ))}
            </div>
          </motion.div>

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

const faqItems = [
  { question: 'faq.0.question', answer: 'faq.0.answer' },
  { question: 'faq.1.question', answer: 'faq.1.answer' },
  { question: 'faq.2.question', answer: 'faq.2.answer' },
  { question: 'faq.3.question', answer: 'faq.3.answer' },
  { question: 'faq.4.question', answer: 'faq.4.answer' },
  { question: 'faq.5.question', answer: 'faq.5.answer' },
];

function FAQItem({ question, answer, index }: { question: string; answer: string; index: number }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 text-left focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        <span className="font-medium text-lg pr-4">{question}</span>
        <ChevronDown
          className={`h-5 w-5 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-96 pb-6' : 'max-h-0'}`}
      >
        <div className="px-6 text-muted-foreground leading-relaxed">
          {answer}
        </div>
      </div>
    </div>
  );
}