'use client';

import { useStore } from '@/lib/store';
import { useC } from '@/lib/content-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Send } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface ContactClientProps {
  locale: 'en' | 'tr';
}

export function ContactClient({ locale }: ContactClientProps) {
  const { setActiveSection } = useStore();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pageTitle = useC(locale, 'contact.page.title', 'contact.title');
  const pageSubtitle = useC(locale, 'contact.page.subtitle', 'contact.subtitle');
  const nameLabel = useC(locale, 'contact.page.nameLabel', 'contact.name');
  const emailLabel = useC(locale, 'contact.page.emailLabel', 'contact.email');
  const messageLabel = useC(locale, 'contact.page.messageLabel', 'contact.message');
  const submitLabel = useC(locale, 'contact.page.submitLabel', 'contact.send');
  const addressLabel = useC(locale, 'contact.page.addressLabel', 'contact.address');
  const addressValue = useC(locale, 'contact.page.addressValue', 'contact.addressValue');
  const phoneLabel = useC(locale, 'contact.page.phoneLabel', 'contact.phone');
  const phoneValue = useC(locale, 'contact.page.phoneValue', 'contact.phoneValue');
  const emailDetailLabel = useC(locale, 'contact.page.emailDetailLabel', 'contact.emailLabel');
  const emailDetailValue = useC(locale, 'contact.page.emailDetailValue', 'contact.emailValue');
  const sentSuccess = useC(locale, 'contact.page.sentSuccess', 'contact.sentSuccess');
  const sentError = useC(locale, 'contact.page.sentError', 'contact.sentError');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'contact', ...formData }),
      });
      
      if (response.ok) {
        toast.success(sentSuccess);
        setFormData({ name: '', email: '', message: '' });
      } else {
        toast.error(sentError);
      }
    } catch {
      toast.error(sentError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToSection = (section: string) => {
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(section);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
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
            {pageTitle}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {pageSubtitle}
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
                {nameLabel}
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
                {emailLabel}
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
                {messageLabel}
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
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Sending...' : submitLabel}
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
                  <h4 className="text-sm font-semibold">{emailDetailLabel}</h4>
                  <p className="mt-0.5 text-sm text-muted-foreground">{emailDetailValue}</p>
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