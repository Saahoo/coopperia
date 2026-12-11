'use client';

import { useStore } from '@/lib/store';
import { t } from '@/i18n';
import { useC, useCImage } from '@/lib/content-context';
import { motion } from 'framer-motion';
import { Hammer, Recycle, Landmark } from 'lucide-react';

export function AboutSection() {
  const { locale } = useStore();
  const aboutImage = useCImage(locale, 'home.about.image');
  const title = useC(locale, 'home.about.title', 'about.title');
  const subtitle = useC(locale, 'home.about.subtitle', 'about.subtitle');
  const p1 = useC(locale, 'home.about.p1', 'about.p1');
  const p2 = useC(locale, 'home.about.p2', 'about.p2');
  const p3 = useC(locale, 'home.about.p3', 'about.p3');
  const p4 = useC(locale, 'home.about.p4', 'about.p4');
  const valuesTitle = useC(locale, 'home.about.valuesTitle', 'about.values');
  const value1Title = useC(locale, 'home.about.value1Title', 'about.craftsmanship');
  const value1Desc = useC(locale, 'home.about.value1Desc', 'about.craftsmanshipDesc');
  const value2Title = useC(locale, 'home.about.value2Title', 'about.sustainability');
  const value2Desc = useC(locale, 'home.about.value2Desc', 'about.sustainabilityDesc');
  const value3Title = useC(locale, 'home.about.value3Title', 'about.heritage');
  const value3Desc = useC(locale, 'home.about.value3Desc', 'about.heritageDesc');
  const values = [
    { icon: Hammer, title: value1Title, desc: value1Desc },
    { icon: Recycle, title: value2Title, desc: value2Desc },
    { icon: Landmark, title: value3Title, desc: value3Desc },
  ];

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
            {title}
          </h2>
          <p className="mt-2 font-playfair text-lg text-primary italic">
            {subtitle}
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
            {aboutImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={aboutImage}
                alt={title}
                className="relative h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white/70">
                  <span className="font-playfair text-6xl font-bold">C</span>
                  <p className="mt-2 text-sm tracking-[0.3em] uppercase">
                    {t(locale, 'about.website')}
                  </p>
                </div>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-4"
          >
            <p className="text-sm leading-relaxed text-muted-foreground">
              {p1}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {p2}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {p3}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {p4}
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
            {valuesTitle}
          </h3>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {values.map((val, index) => (
              <motion.div
                key={val.title}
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
                  {val.title}
                </h4>
                <p className="mt-2 text-sm text-muted-foreground">
                  {val.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
