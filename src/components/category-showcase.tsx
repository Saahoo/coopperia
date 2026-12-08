'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { t } from '@/i18n';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface CategoryCard {
  slug: string;
  key: string | null;
  section: string;
  bg: string;
  textColor: string;
  icon: string;
  descKey: string | null;
  description: string;
  name: string;
}

const categoryBgs: Record<string, string> = {
  showpieces: 'bg-[#1a4a4a]',
  dinnerware: 'bg-[#c4856a]',
  'serving-ware': 'bg-[#7a9a7a]',
  'limited-editions': 'bg-[#6b2d3e]',
};

const categoryTextColors: Record<string, string> = {
  showpieces: 'text-white',
  dinnerware: 'text-[#3d2010]',
  'serving-ware': 'text-white',
  'limited-editions': 'text-white',
};

const categoryIcons: Record<string, string> = {
  showpieces: '✦',
  dinnerware: '◈',
  'serving-ware': '❖',
  'limited-editions': '★',
};

const SLUG_TO_KEY: Record<string, string> = {
  showpieces: 'showpieces',
  dinnerware: 'dinnerware',
  'serving-ware': 'servingWare',
  'limited-editions': 'limitedEditions',
};
const FALLBACK_BG = 'bg-[#8b5e3c]';
const FALLBACK_TEXT = 'text-white';
const FALLBACK_ICON = '✦';

const capitalize = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

const enrich = (c: any): CategoryCard => {
  const key = SLUG_TO_KEY[c.slug] || null;
  return {
    slug: c.slug,
    key,
    section: c.slug,
    bg: categoryBgs[c.slug] || FALLBACK_BG,
    textColor: categoryTextColors[c.slug] || FALLBACK_TEXT,
    icon: categoryIcons[c.slug] || FALLBACK_ICON,
    descKey: key ? `${key}Desc` : null,
    description: c.description || '',
    name: c.name || '',
  };
};

// Immediate first render (so the grid is never empty), replaced by live categories on mount.
const DEFAULT_CARDS: CategoryCard[] = [
  { slug: 'showpieces', key: 'showpieces', section: 'showpieces', bg: categoryBgs.showpieces, textColor: categoryTextColors.showpieces, icon: categoryIcons.showpieces, descKey: 'showpiecesDesc', description: '', name: 'Showpieces' },
  { slug: 'dinnerware', key: 'dinnerware', section: 'dinnerware', bg: categoryBgs.dinnerware, textColor: categoryTextColors.dinnerware, icon: categoryIcons.dinnerware, descKey: 'dinnerwareDesc', description: '', name: 'Dinnerware' },
  { slug: 'serving-ware', key: 'servingWare', section: 'serving-ware', bg: categoryBgs['serving-ware'], textColor: categoryTextColors['serving-ware'], icon: categoryIcons['serving-ware'], descKey: 'servingWareDesc', description: '', name: 'Serving Ware' },
  { slug: 'limited-editions', key: 'limitedEditions', section: 'limited-editions', bg: categoryBgs['limited-editions'], textColor: categoryTextColors['limited-editions'], icon: categoryIcons['limited-editions'], descKey: 'limitedEditionsDesc', description: '', name: 'Limited Editions' },
];

export function CategoryShowcase() {
  const { locale, setActiveSection } = useStore();
  const [cards, setCards] = useState<CategoryCard[]>(DEFAULT_CARDS);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setCards(data.filter((c: any) => c.isActive !== false).map(enrich));
        }
      })
      .catch(() => {
        /* keep defaults on error */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const scrollToShop = (section?: string) => {
    const el = document.getElementById('shop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      if (section) {
        setActiveSection(section);
      }
    }
  };

  return (
    <section id="categories" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="font-playfair text-3xl font-bold sm:text-4xl">
            {t(locale, 'categories.title')}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {t(locale, 'categories.subtitle')}
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((cat, index) => {
            const title = cat.key ? t(locale, `categories.${cat.key}`) : capitalize(cat.name);
            const desc = cat.descKey ? t(locale, `categories.${cat.descKey}`) : cat.description;
            return (
              <motion.button
                key={cat.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                onClick={() => scrollToShop(cat.section)}
                className={`group relative flex min-h-[180px] flex-col justify-end overflow-hidden rounded-lg p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${cat.bg}`}
              >
                {/* Icon watermark */}
                <span
                  className={`absolute right-3 top-3 text-5xl opacity-20 transition-opacity group-hover:opacity-40 ${cat.textColor}`}
                >
                  {cat.icon}
                </span>

                <div className="relative z-10 text-left">
                  <h3 className={`font-playfair text-xl font-bold ${cat.textColor}`}>
                    {title}
                  </h3>
                  {desc && (
                    <p className={`mt-1.5 text-sm leading-relaxed opacity-80 ${cat.textColor}`}>
                      {desc}
                    </p>
                  )}
                  <div className={`mt-3 flex items-center gap-1 text-sm font-medium opacity-0 transition-all duration-300 group-hover:opacity-100 ${cat.textColor}`}>
                    {t(locale, 'products.viewDetails')}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
