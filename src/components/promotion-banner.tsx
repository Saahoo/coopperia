'use client';

import { useStore } from '@/lib/store';
import { t } from '@/i18n';
import { Truck } from 'lucide-react';
import { motion } from 'framer-motion';

export function PromotionBanner() {
  const { locale } = useStore();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden"
    >
      <div
        className=""
        style={{
          background:
            'linear-gradient(90deg, #8b5e3c 0%, #c4856a 50%, #8b5e3c 100%)',
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 py-3.5 sm:gap-4">
          <Truck className="h-5 w-5 shrink-0 text-white" />
          <p className="text-center text-sm font-medium text-white sm:text-base">
            {t(locale, 'cart.freeShipping')}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
