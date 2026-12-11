import { PrismaClient } from '@prisma/client';
import enMessages from '../src/messages/en.json';
import trMessages from '../src/messages/tr.json';
import { contentSections, type ContentField, type ContentSectionDefinition } from '../src/lib/content-catalog';

const db = new PrismaClient();

type Locale = 'en' | 'tr';

const messages: Record<Locale, any> = { en: enMessages, tr: trMessages };

function getNested(source: any, path: string): string | undefined {
  return path
    .split('.')
    .reduce<any>((value, key) => (value && typeof value === 'object' ? value[key] : undefined), source);
}

function fieldDefault(field: ContentField, locale: Locale): string {
  if (field.i18nKey) {
    const localized = getNested(messages[locale], field.i18nKey);
    if (typeof localized === 'string' && localized.trim() !== '') return localized;
  }
  if (locale === 'tr' && field.defaultValueTr) return field.defaultValueTr;
  return field.defaultValue ?? '';
}

function prismaType(field: ContentField): 'TEXT' | 'TEXTAREA' | 'IMAGE' | 'URL' | 'JSON' {
  switch (field.type) {
    case 'textarea':
      return 'TEXTAREA';
    case 'image':
      return 'IMAGE';
    case 'url':
      return 'URL';
    case 'json':
      return 'JSON';
    default:
      return 'TEXT';
  }
}

async function main() {
  for (const section of contentSections) {
    await db.contentSection.upsert({
      where: { key: section.key },
      update: {
        name: section.name,
        description: section.description,
        sortOrder: section.sortOrder,
      },
      create: {
        key: section.key,
        name: section.name,
        description: section.description,
        sortOrder: section.sortOrder,
      },
    });

    for (const field of section.fields) {
      for (const locale of ['en', 'tr'] as Locale[]) {
        const value = fieldDefault(field, locale);
        await db.websiteContent.upsert({
          where: { key_locale: { key: field.key, locale } },
          update: {},
          create: {
            key: field.key,
            locale,
            type: prismaType(field),
            value,
            draftValue: null,
          },
        });
      }
    }
  }

  console.log(`Seeded ${contentSections.length} content sections and all locale field defaults.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });