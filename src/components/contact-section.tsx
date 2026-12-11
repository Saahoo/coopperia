'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { useC } from '@/lib/content-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Send } from 'lucide-react';

export function ContactSection() {
  const { locale } = useStore();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const title = useC(locale, 'home.contact.title', 'contact.title');
  const subtitle = useC(locale, 'home.contact.subtitle', 'contact.subtitle');
  const addressLabel = useC(locale, 'home.contact.addressLabel', 'contact.address');
  const addressValue = useC(locale, 'home.contact.addressValue', 'contact.addressValue');
  const phoneLabel = useC(locale, 'home.contact.phoneLabel', 'contact.phone');
  const phoneValue = useC(locale, 'home.contact.phoneValue', 'contact.phoneValue');
  const emailLabel = useC(locale, 'home.contact.emailLabel', 'contact.emailLabel');
  const emailValue = useC(locale, 'home.contact.emailValue', 'contact.emailValue');
  const formNameLabel = useC(locale, 'home.contact.formNameLabel', 'contact.name');
  const formEmailLabel = useC(locale, 'home.contact.formEmailLabel', 'contact.email');
  const formMessageLabel = useC(locale, 'home.contact.formMessageLabel', 'contact.message');
  const submitLabel = useC(locale, 'home.contact.submitLabel', 'contact.send');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <section id="contact" className="py-16 sm:py-20 bg-secondary/30">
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
          <p className="mt-3 text-muted-foreground">
            {subtitle}
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* Contact form */}
          <motion.form
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div>
              <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium">
                {formNameLabel}
              </label>
              <Input
                id="contact-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="min-h-[44px]"
                required
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium">
                {formEmailLabel}
              </label>
              <Input
                id="contact-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="min-h-[44px]"
                required
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium">
                {formMessageLabel}
              </label>
              <Textarea
                id="contact-message"
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="min-h-[120px]"
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 min-h-[48px]"
            >
              <Send className="mr-2 h-4 w-4" />
              {submitLabel}
            </Button>
          </motion.form>

          {/* Contact info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-6"
          >
            <div className="rounded-lg border border-border bg-card p-6 space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 min-w-[44px] min-h-[44px]">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">{addressLabel}</h4>
                  <p className="mt-0.5 text-sm text-muted-foreground">{addressValue}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 min-w-[44px] min-h-[44px]">
                  <Phone className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">{phoneLabel}</h4>
                  <p className="mt-0.5 text-sm text-muted-foreground">{phoneValue}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 min-w-[44px] min-h-[44px]">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold">{emailLabel}</h4>
                  <p className="mt-0.5 text-sm text-muted-foreground">{emailValue}</p>
                </div>
              </div>
            </div>

            {/* Map placeholder */}
            <div
              className="h-48 w-full overflow-hidden rounded-lg"
              style={{
                background: 'linear-gradient(135deg, #e8ddd0 0%, #d4c4b0 100%)',
              }}
            >
              <div className="flex h-full items-center justify-center text-muted-foreground">
                <MapPin className="mr-2 h-5 w-5" />
                <span className="text-sm">{addressValue}</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
