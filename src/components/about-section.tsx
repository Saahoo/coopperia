'use client';

import { useStore } from '@/lib/store';
import { t } from '@/i18n';
import { motion } from 'framer-motion';
import { Hammer, Recycle, Landmark } from 'lucide-react';

const values = [
  { icon: Hammer, titleKey: 'about.craftsmanship', descKey: 'about.craftsmanshipDesc' },
  { icon: Recycle, titleKey: 'about.sustainability', descKey: 'about.sustainabilityDesc' },
  { icon: Landmark, titleKey: 'about.heritage', descKey: 'about.heritageDesc' },
];

export function AboutSection() {
  const { locale } = useStore();

  return (
    <section id="about" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="font-playfair text-3xl font-bold sm:text-4xl">
            {t(locale, 'about.title')}
          </h2>
          <p className="mt-2 font-playfair text-lg text-primary italic">
            {t(locale, 'about.subtitle')}
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative aspect-[4/3] overflow-hidden rounded-xl"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(135deg, #2a1810 0%, #4a2a1a 40%, #8b5e3c 100%)',
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white/70">
                <span className="font-playfair text-6xl font-bold">C</span>
                <p className="mt-2 text-sm tracking-[0.3em] uppercase">
                  {t(locale, 'about.website')}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-4"
          >
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t(locale, 'about.p1')}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t(locale, 'about.p2')}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t(locale, 'about.p3')}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t(locale, 'about.p4')}
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-16"
        >
          <h3 className="text-center font-playfair text-2xl font-bold">
            {t(locale, 'about.values')}
          </h3>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {values.map((val, index) => (
              <motion.div
                key={val.titleKey}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="rounded-lg border border-border bg-card p-6 text-center transition-shadow hover:shadow-md"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <val.icon className="h-6 w-6 text-primary" />
                </div>
                <h4 className="mt-4 font-playfair text-lg font-bold">
                  {t(locale, val.titleKey)}
                </h4>
                <p className="mt-2 text-sm text-muted-foreground">
                  {t(locale, val.descKey)}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
