'use client';

import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { motion } from 'framer-motion';
import { ChevronDown, HelpCircle, Search, Filter, X } from 'lucide-react';
import { useState } from 'react';

interface FAQClientProps {
  locale: 'en' | 'tr';
}

export function FAQClient({ locale }: FAQClientProps) {
  const { setActiveSection } = useStore();
  const t = (key: string) => getT(locale, `faq.${key}`);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const categories = [
    { id: 'all', labelKey: 'categories.all', icon: HelpCircle },
    { id: 'orders', labelKey: 'categories.orders', icon: HelpCircle },
    { id: 'shipping', labelKey: 'categories.shipping', icon: HelpCircle },
    { id: 'returns', labelKey: 'categories.returns', icon: HelpCircle },
    { id: 'payment', labelKey: 'categories.payment', icon: HelpCircle },
    { id: 'account', labelKey: 'categories.account', icon: HelpCircle },
    { id: 'products', labelKey: 'categories.products', icon: HelpCircle },
  ];

  const faqItems = [
    { 
      id: 0, 
      category: 'orders',
      questionKey: 'faq.0.question',
      answerKey: 'faq.0.answer',
    },
    { 
      id: 1, 
      category: 'orders',
      questionKey: 'faq.1.question',
      answerKey: 'faq.1.answer',
    },
    { 
      id: 2, 
      category: 'shipping',
      questionKey: 'faq.2.question',
      answerKey: 'faq.2.answer',
    },
    { 
      id: 3, 
      category: 'shipping',
      questionKey: 'faq.3.question',
      answerKey: 'faq.3.answer',
    },
    { 
      id: 4, 
      category: 'returns',
      questionKey: 'faq.4.question',
      answerKey: 'faq.4.answer',
    },
    { 
      id: 5, 
      category: 'returns',
      questionKey: 'faq.5.question',
      answerKey: 'faq.5.answer',
    },
    { 
      id: 6, 
      category: 'payment',
      questionKey: 'faq.6.question',
      answerKey: 'faq.6.answer',
    },
    { 
      id: 7, 
      category: 'payment',
      questionKey: 'faq.7.question',
      answerKey: 'faq.7.answer',
    },
    { 
      id: 8, 
      category: 'account',
      questionKey: 'faq.8.question',
      answerKey: 'faq.8.answer',
    },
    { 
      id: 9, 
      category: 'account',
      questionKey: 'faq.9.question',
      answerKey: 'faq.9.answer',
    },
    { 
      id: 10, 
      category: 'products',
      questionKey: 'faq.10.question',
      answerKey: 'faq.10.answer',
    },
    { 
      id: 11, 
      category: 'products',
      questionKey: 'faq.11.question',
      answerKey: 'faq.11.answer',
    },
  ];

  const filteredFAQs = faqItems.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      t(item.questionKey).toLowerCase().includes(searchQuery.toLowerCase()) ||
      t(item.answerKey).toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const scrollToContact = () => {
    setActiveSection('contact');
  };

  return (
    <section id="faq" className="py-16 sm:py-24">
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

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8"
        >
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-12 pr-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === category.id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                <category.icon className="h-4 w-4" />
                {t(category.labelKey)}
              </button>
            ))}
          </div>
        </motion.div>

        {/* FAQ Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {filteredFAQs.length === 0 ? (
            <div className="text-center py-12">
              <HelpCircle className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">{t('noResults')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFAQs.map((item, index) => (
                <FAQItem
                  key={item.id}
                  item={item}
                  index={index}
                  isOpen={openFaq === item.id}
                  onToggle={() => setOpenFaq(openFaq === item.id ? null : item.id)}
                  t={t}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* Contact CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-16 rounded-xl bg-gradient-to-r from-primary to-primary/80 p-8 sm:p-12 text-center text-white"
        >
          <h2 className="font-playfair text-3xl font-bold mb-4">
            {t('contactCta.title')}
          </h2>
          <p className="text-white/90 mb-6 max-w-xl mx-auto">
            {t('contactCta.desc')}
          </p>
          <button
            onClick={() => setActiveSection('contact')}
            className="inline-flex items-center gap-2 bg-white text-primary hover:bg-white/90 font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            {t('contactCta.button')}
          </button>
        </motion.div>
      </div>
    </section>
  );
}

function FAQItem({ 
  item, 
  index, 
  isOpen, 
  onToggle, 
  t 
}: { 
  item: { id: number; questionKey: string; answerKey: string };
  index: number;
  isOpen: boolean;
  onToggle: () => void;
  t: (key: string) => string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group rounded-lg border border-border bg-card overflow-hidden"
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 text-left focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        <span className="font-medium text-lg pr-4 text-left">
          {t(item.questionKey)}
        </span>
        <ChevronDown
          className={`h-5 w-5 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0, paddingBottom: isOpen ? 24 : 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="overflow-hidden"
      >
        <div className="px-6 text-muted-foreground leading-relaxed">
          {t(item.answerKey)}
        </div>
      </motion.div>
    </motion.div>
  );
}