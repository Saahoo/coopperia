import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminContent,
  publishContentDrafts,
  saveContentDraft,
  discardContentDraft,
  discardSectionDrafts,
  updateSectionEnabled,
} from '@/lib/content';
import { contentSections, getSectionDefinition } from '@/lib/content-catalog';
import { getClientIp, jsonError, requireAdmin } from '@/lib/admin-auth';

export const runtime = 'nodejs';

const MAX_LENGTH = 20000;

type Locale = 'en' | 'tr';

function parseLocale(value: unknown): Locale | null {
  return value === 'tr' ? 'tr' : value === 'en' ? 'en' : null;
}

function validateValue(
  fieldKey: string,
  type: 'text' | 'textarea' | 'image' | 'url' | 'json',
  value: string,
): string | null {
  if (typeof value !== 'string') return 'Value must be text';
  if (value.length > MAX_LENGTH) return `Value is too long (max ${MAX_LENGTH} characters)`;

  if (type === 'url') {
    if (value === '') return null;
    const valid =
      /^https?:\/\//i.test(value) ||
      value.startsWith('/') ||
      value.startsWith('mailto:') ||
      value.startsWith('tel:');
    if (!valid) return 'URL must be http(s), mailto, tel, or a site-relative path';
  }

  if (type === 'image') {
    if (value === '') return null;
    const valid =
      /^https?:\/\//i.test(value) ||
      value.startsWith('/') ||
      value.startsWith('data:image/');
    if (!valid) return 'Image must be an http(s) URL, a site-relative path, or a data URL';
  }

  if (type === 'json') {
    try {
      JSON.parse(value);
    } catch {
      return 'JSON is invalid';
    }
  }

  void fieldKey;
  return null;
}

export async function GET(request: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  const locale = parseLocale(request.nextUrl.searchParams.get('locale')) ?? 'en';
  const sections = await getAdminContent(locale);
  return NextResponse.json({ locale, sections });
}

export async function POST(request: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return jsonError('Invalid request body');

    const actor = {
      userId: (session.user as any)?.id ?? null,
      adminName: (session.user as any)?.email ?? null,
      ipAddress: getClientIp(request),
      userAgent: request.headers.get('user-agent') ?? null,
    };

    const action = typeof body.action === 'string' ? body.action : 'save';
    const locale = parseLocale(body.locale);

    if (action === 'publish') {
      if (!locale) return jsonError('A valid locale is required');
      const published = await publishContentDrafts(locale, actor);
      return NextResponse.json({ ok: true, published });
    }

    if (action === 'discard') {
      if (!locale) return jsonError('A valid locale is required');
      if (typeof body.key !== 'string') return jsonError('A content key is required');
      await discardContentDraft(body.key, locale, actor);
      return NextResponse.json({ ok: true });
    }

    if (action === 'discardSection') {
      if (!locale) return jsonError('A valid locale is required');
      if (typeof body.sectionKey !== 'string') return jsonError('A section key is required');
      const discarded = await discardSectionDrafts(body.sectionKey, locale, actor);
      return NextResponse.json({ ok: true, discarded });
    }

    if (action === 'saveSection') {
      if (!locale) return jsonError('A valid locale is required');
      if (typeof body.sectionKey !== 'string') return jsonError('A section key is required');
      const section = getSectionDefinition(body.sectionKey);
      if (!section) return jsonError('Unknown section', 404);

      const values =
        body.values && typeof body.values === 'object' ? (body.values as Record<string, unknown>) : {};
      let saved = 0;

      for (const field of section.fields) {
        const rawValue = values[field.key];
        const value = typeof rawValue === 'string' ? rawValue : (field.defaultValue ?? '');
        const validationError = validateValue(field.key, field.type, value);
        if (validationError) return jsonError(validationError, 400);
        await saveContentDraft(field.key, locale, field.type, value, actor);
        saved += 1;
      }

      return NextResponse.json({ ok: true, saved });
    }

    if (action === 'toggleSection') {
      if (typeof body.sectionKey !== 'string') return jsonError('A section key is required');
      if (typeof body.enabled !== 'boolean') return jsonError('Enabled must be true or false');
      await updateSectionEnabled(body.sectionKey, body.enabled, actor);
      return NextResponse.json({ ok: true });
    }

    // Default: save a single field draft.
    const key = typeof body.key === 'string' ? body.key : '';
    const type = body.type;
    const value = typeof body.value === 'string' ? body.value : '';
    if (!locale) return jsonError('A valid locale is required');
    if (!key) return jsonError('A content key is required');

    const field = findField(key);
    if (!field) return jsonError('Unknown content key', 404);
    if (type && type !== field.type) {
      return jsonError(`Field type does not match ${field.type}`, 400);
    }

    const validationError = validateValue(key, field.type, value);
    if (validationError) return jsonError(validationError, 400);

    await saveContentDraft(key, locale, field.type, value, actor);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[Content API]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function findField(key: string) {
  for (const section of contentSections) {
    const field = section.fields.find((item) => item.key === key);
    if (field) return field;
  }
  return null;
}