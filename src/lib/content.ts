import 'server-only';

import { db } from '@/lib/db';
import {
  contentSections,
  getFieldType,
  getSectionDefinition,
  type ContentField,
  type ContentSectionDefinition,
} from '@/lib/content-catalog';

export interface AdminContentField {
  key: string;
  label: string;
  type: ContentField['type'];
  i18nKey?: string;
  placeholder?: string;
  help?: string;
  defaultValue?: string;
  defaultValueTr?: string;
  value: string;
  draftValue: string | null;
  hasDraft: boolean;
  updatedAt: string | null;
}

export interface AdminContentSection {
  key: string;
  name: string;
  description: string | null;
  icon: string;
  sortOrder: number;
  enabled: boolean;
  fields: AdminContentField[];
}

type Locale = 'en' | 'tr';

type AuditActor = {
  userId?: string | null;
  adminName?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
};

function audit(
  action: 'CREATE' | 'UPDATE' | 'DELETE',
  entity: string,
  entityId: string | null,
  details: unknown,
  actor?: AuditActor,
) {
  return db.auditLog.create({
    data: {
      action,
      entity,
      entityId,
      details: details as any,
      userId: actor?.userId ?? undefined,
      adminName: actor?.adminName ?? undefined,
      ipAddress: actor?.ipAddress ?? undefined,
      userAgent: actor?.userAgent ?? undefined,
    },
  });
}

function toIso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

export async function getPublishedContent(locale: Locale): Promise<Record<string, string>> {
  const rows = await db.websiteContent.findMany({
    where: { locale },
    select: { key: true, value: true },
  });
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export async function getAdminContent(locale: Locale): Promise<AdminContentSection[]> {
  const dbSections = await db.contentSection.findMany({
    orderBy: { sortOrder: 'asc' },
  });
  const dbContent = await db.websiteContent.findMany({ where: { locale } });
  const contentByKey = new Map(dbContent.map((row) => [row.key, row]));

  return contentSections
    .map((section: ContentSectionDefinition) => {
      const dbSection = dbSections.find((item) => item.key === section.key);
      return {
        key: section.key,
        name: section.name,
        description: section.description ?? dbSection?.description ?? null,
        icon: section.icon,
        sortOrder: section.sortOrder,
        enabled: dbSection?.enabled ?? true,
        fields: section.fields.map((field: ContentField) => {
          const row = contentByKey.get(field.key);
          return {
            key: field.key,
            label: field.label,
            type: field.type,
            i18nKey: field.i18nKey,
            placeholder: field.placeholder,
            help: field.help,
            defaultValue: field.defaultValue,
            defaultValueTr: field.defaultValueTr,
            value: row?.value ?? '',
            draftValue: row?.draftValue ?? null,
            hasDraft: row?.draftValue !== null && row?.draftValue !== undefined,
            updatedAt: toIso(row?.updatedAt),
          };
        }),
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveContentDraft(
  key: string,
  locale: Locale,
  type: ContentField['type'],
  value: string,
  actor?: AuditActor,
): Promise<void> {
  const section = contentSections.find((item) =>
    item.fields.some((field) => field.key === key),
  );
  if (!section) throw new Error('Unknown content key');
  const field = section.fields.find((item) => item.key === key);
  if (!field) throw new Error('Unknown content key');

  const existing = await db.websiteContent.findUnique({
    where: { key_locale: { key, locale } },
  });

  if (existing) {
    await db.websiteContent.update({
      where: { key_locale: { key, locale } },
      data: { draftValue: value, updatedById: actor?.userId ?? null },
    });
  } else {
    await db.websiteContent.create({
      data: {
        key,
        locale,
        type: getFieldType(field.type),
        value: '',
        draftValue: value,
        updatedById: actor?.userId ?? null,
      },
    });
  }

  await audit('UPDATE', 'WebsiteContent', `${key}:${locale}`, { key, locale, action: 'draft' }, actor);
}

export async function publishContentDrafts(locale: Locale, actor?: AuditActor): Promise<number> {
  const drafts = await db.websiteContent.findMany({
    where: { locale, draftValue: { not: null } },
    select: { key: true, draftValue: true },
  });

  for (const draft of drafts) {
    await db.websiteContent.update({
      where: { key_locale: { key: draft.key, locale } },
      data: {
        value: draft.draftValue ?? '',
        draftValue: null,
        updatedById: actor?.userId ?? null,
      },
    });
  }

  if (drafts.length > 0) {
    await audit(
      'UPDATE',
      'WebsiteContent',
      `locale:${locale}`,
      { locale, published: drafts.map((draft) => draft.key) },
      actor,
    );
  }

  return drafts.length;
}

export async function discardContentDraft(
  key: string,
  locale: Locale,
  actor?: AuditActor,
): Promise<void> {
  await db.websiteContent.update({
    where: { key_locale: { key, locale } },
    data: { draftValue: null, updatedById: actor?.userId ?? null },
  });
  await audit('UPDATE', 'WebsiteContent', `${key}:${locale}`, { key, locale, action: 'discard' }, actor);
}

export async function discardSectionDrafts(
  sectionKey: string,
  locale: Locale,
  actor?: AuditActor,
): Promise<number> {
  const section = getSectionDefinition(sectionKey);
  if (!section) throw new Error('Unknown section');

  const keys = section.fields.map((field) => field.key);
  const result = await db.websiteContent.updateMany({
    where: { key: { in: keys }, locale },
    data: { draftValue: null, updatedById: actor?.userId ?? null },
  });

  await audit(
    'UPDATE',
    'WebsiteContent',
    `section:${sectionKey}:${locale}`,
    { sectionKey, locale, discarded: result.count },
    actor,
  );

  return result.count;
}

export async function updateSectionEnabled(
  sectionKey: string,
  enabled: boolean,
  actor?: AuditActor,
): Promise<void> {
  const section = getSectionDefinition(sectionKey);
  if (!section) throw new Error('Unknown section');

  await db.contentSection.upsert({
    where: { key: sectionKey },
    update: { enabled },
    create: {
      key: sectionKey,
      name: section.name,
      description: section.description,
      enabled,
      sortOrder: section.sortOrder,
    },
  });

  await audit(
    'UPDATE',
    'ContentSection',
    sectionKey,
    { key: sectionKey, enabled },
    actor,
  );
}