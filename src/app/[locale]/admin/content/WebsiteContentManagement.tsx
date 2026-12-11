'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Eye,
  ImagePlus,
  LayoutTemplate,
  Loader2,
  Mail,
  PhoneCall,
  Save,
  Search,
  Store,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { ContentPreview } from '@/components/admin/ContentPreview';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Locale = 'en' | 'tr';

type FieldType = 'text' | 'textarea' | 'image' | 'url' | 'json';

interface FieldData {
  key: string;
  label: string;
  type: FieldType;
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

interface SectionData {
  key: string;
  name: string;
  description: string | null;
  icon: string;
  sortOrder: number;
  enabled: boolean;
  fields: FieldData[];
}

interface Notice {
  type: 'success' | 'error';
  message: string;
}

const SECTION_ICONS: Record<string, LucideIcon> = {
  LayoutTemplate,
  PhoneCall,
  Navigation: LayoutTemplate,
  Mail,
  Store,
  Search: LayoutTemplate,
  Info: LayoutTemplate,
};

export function WebsiteContentManagement() {
  const [locale, setLocale] = useState<Locale>('en');
  const [sections, setSections] = useState<SectionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [draftKeys, setDraftKeys] = useState<Set<string>>(new Set());
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewSize, setPreviewSize] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(
    async (targetLocale: Locale, preserveSelection = false) => {
      setLoading(true);
      try {
        const response = await fetch(`/api/admin/content?locale=${targetLocale}`, {
          cache: 'no-store',
        });
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error || 'Failed to load website content');
        }
        const data = (await response.json()) as { sections: SectionData[] };
        setSections(data.sections);

        const nextDrafts: Record<string, string> = {};
        const nextEnabled: Record<string, boolean> = {};
        const nextDraftKeys = new Set<string>();

        for (const section of data.sections) {
          nextEnabled[section.key] = section.enabled;
          for (const field of section.fields) {
            nextDrafts[field.key] = field.draftValue ?? field.value;
            if (field.hasDraft) nextDraftKeys.add(field.key);
          }
        }

        setDrafts(nextDrafts);
        setEnabled(nextEnabled);
        setDraftKeys(nextDraftKeys);
        setSelectedKey((current) =>
          preserveSelection && current && data.sections.some((section) => section.key === current)
            ? current
            : data.sections[0]?.key ?? null,
        );
        setDirty(false);
        setNotice(null);
      } catch (error) {
        setNotice({
          type: 'error',
          message: error instanceof Error ? error.message : 'Failed to load website content',
        });
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void load(locale);
  }, [locale, load]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  const selected = sections.find((section) => section.key === selectedKey) ?? null;

  const filteredSections = useMemo(
    () =>
      sections.filter((section) => {
        const query = search.trim().toLowerCase();
        if (!query) return true;
        return (
          section.name.toLowerCase().includes(query) ||
          section.description?.toLowerCase().includes(query) ||
          section.fields.some((field) => field.label.toLowerCase().includes(query))
        );
      }),
    [sections, search],
  );

  const updateDraft = (key: string, value: string) => {
    setDrafts((current) => ({ ...current, [key]: value }));
    setDraftKeys((current) => new Set(current).add(key));
    setDirty(true);
  };

  const api = async (payload: Record<string, unknown>) => {
    const response = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'Request failed');
    return body;
  };

  const saveSelected = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const values = Object.fromEntries(selected.fields.map((field) => [field.key, drafts[field.key] ?? '']));
      await api({ action: 'saveSection', locale, sectionKey: selected.key, values });
      setNotice({ type: 'success', message: `Draft saved for ${selected.name}.` });
      await load(locale, true);
    } catch (error) {
      setNotice({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save draft',
      });
    } finally {
      setSaving(false);
    }
  };

  const publishAll = async () => {
    setPublishing(true);
    try {
      const body = await api({ action: 'publish', locale });
      setNotice({
        type: 'success',
        message: `Published ${body.published ?? 0} change${body.published === 1 ? '' : 's'} to the live site.`,
      });
      await load(locale, true);
    } catch (error) {
      setNotice({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to publish changes',
      });
    } finally {
      setPublishing(false);
    }
  };

  const discardSelected = async () => {
    if (!selected) return;
    if (!window.confirm(`Discard unsaved changes for ${selected.name}?`)) return;
    setDiscarding(true);
    try {
      await api({ action: 'discardSection', locale, sectionKey: selected.key });
      setNotice({ type: 'success', message: `Discarded unsaved changes for ${selected.name}.` });
      await load(locale, true);
    } catch (error) {
      setNotice({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to discard changes',
      });
    } finally {
      setDiscarding(false);
    }
  };

  const toggleSection = async (section: SectionData) => {
    const nextEnabled = !section.enabled;
    try {
      await api({ action: 'toggleSection', sectionKey: section.key, enabled: nextEnabled });
      setEnabled((current) => ({ ...current, [section.key]: nextEnabled }));
      setSections((current) =>
        current.map((item) => (item.key === section.key ? { ...item, enabled: nextEnabled } : item)),
      );
      setNotice({
        type: 'success',
        message: `${section.name} is now ${nextEnabled ? 'visible' : 'hidden'} on the storefront.`,
      });
    } catch (error) {
      setNotice({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to update section',
      });
    }
  };

  const uploadImage = async (field: FieldData, file: File) => {
    setUploadingKey(field.key);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || 'Upload failed');
      updateDraft(field.key, body.url);
      setNotice({ type: 'success', message: 'Image uploaded. Save your draft to keep it.' });
    } catch (error) {
      setNotice({
        type: 'error',
        message: error instanceof Error ? error.message : 'Image upload failed',
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const sectionIcon = (name: string) => {
    const Icon = SECTION_ICONS[name] ?? LayoutTemplate;
    return <Icon className="h-5 w-5" />;
  };

  const previewText = (section: SectionData) => {
    const firstText = section.fields.find((field) => field.type !== 'image' && field.type !== 'json');
    const text = firstText ? drafts[firstText.key] ?? firstText.value : '';
    return text ? text.slice(0, 180) : 'No content yet';
  };

  const selectedHasDrafts = selected ? selected.fields.some((field) => draftKeys.has(field.key)) : false;
  const anyDrafts = draftKeys.size > 0;

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-muted" />
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <div className="h-96 animate-pulse rounded-xl bg-muted" />
          <div className="h-96 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-playfair text-3xl font-bold">Edit Website</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage website sections, content, images and links. Changes are saved as drafts and published separately.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-border bg-card p-1">
            {(['en', 'tr'] as Locale[]).map((item) => (
              <button
                key={item}
                onClick={() => {
                  if (locale === item) return;
                  if (dirty && !window.confirm('Discard unsaved changes before switching locale?')) return;
                  setLocale(item);
                }}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  locale === item ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'
                }`}
              >
                {item === 'en' ? 'English' : 'Türkçe'}
              </button>
            ))}
          </div>
          <Button variant="outline" onClick={() => setPreviewOpen(true)} disabled={!selected}>
            <Eye className="mr-2 h-4 w-4" />
            Preview
          </Button>
          <Button variant="outline" onClick={() => window.open(`/${locale}`, '_blank')}>
            <ArrowUpRight className="mr-2 h-4 w-4" />
            View site
          </Button>
          <Button onClick={publishAll} disabled={publishing || !anyDrafts}>
            {publishing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Check className="mr-2 h-4 w-4" />
            )}
            Publish changes
          </Button>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-start justify-between gap-4 rounded-lg border px-4 py-3 text-sm ${
            notice.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-red-300 bg-red-50 text-red-900'
          }`}
        >
          <p>{notice.message}</p>
          <button onClick={() => setNotice(null)} className="p-1" aria-label="Dismiss notification">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {dirty && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          You have unsaved changes. Use <strong>Save changes</strong> to keep a draft or{' '}
          <strong>Publish changes</strong> to make them live.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <aside className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Filter sections..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>

          <div className="space-y-3">
            {filteredSections.map((section) => (
              <div
                key={section.key}
                className={`rounded-xl border bg-card p-4 transition-colors ${
                  selectedKey === section.key ? 'border-primary ring-1 ring-primary/20' : 'border-border'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {sectionIcon(section.icon)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-sm font-semibold">{section.name}</h2>
                      {!section.enabled && (
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                          Hidden
                        </span>
                      )}
                      {section.fields.some((field) => draftKeys.has(field.key)) && (
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                          Draft
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {section.description ?? 'No description'}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-foreground/70">
                      {previewText(section)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button size="sm" variant={selectedKey === section.key ? 'default' : 'outline'} onClick={() => setSelectedKey(section.key)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" disabled={saving} onClick={() => void saveSelected()}>
                    <Save className="mr-1 h-3.5 w-3.5" />
                    Save changes
                  </Button>
                  <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={enabled[section.key]}
                      onChange={() => void toggleSection(section)}
                      className="h-4 w-4 accent-primary"
                    />
                    {enabled[section.key] ? 'Enabled' : 'Disabled'}
                  </label>
                </div>
              </div>
            ))}
            {filteredSections.length === 0 && (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No sections match your filter.
              </p>
            )}
          </div>
        </aside>

        <section className="min-w-0 rounded-xl border border-border bg-card">
          {selected ? (
            <>
              <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-playfair text-2xl font-bold">{selected.name}</h2>
                    {selectedHasDrafts && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                        Unpublished changes
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {selected.description ?? 'Edit this section’s content.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setPreviewOpen(true)}>
                    <Eye className="mr-1 h-4 w-4" />
                    Preview
                  </Button>
                  <Button size="sm" variant="ghost" disabled={discarding || !selectedHasDrafts} onClick={discardSelected}>
                    <Trash2 className="mr-1 h-4 w-4" />
                    Discard
                  </Button>
                  <Button size="sm" disabled={saving} onClick={() => void saveSelected()}>
                    {saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
                    Save changes
                  </Button>
                </div>
              </div>

              <div className="grid gap-6 p-5 lg:grid-cols-2">
                {selected.fields.map((field) => (
                  <div key={field.key} className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={`field-${field.key}`} className="text-sm font-medium">
                        {field.label}
                      </label>
                      {field.hasDraft && (
                        <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
                          Draft
                        </span>
                      )}
                    </div>

                    {field.type === 'textarea' ? (
                      <Textarea
                        id={`field-${field.key}`}
                        value={drafts[field.key] ?? ''}
                        onChange={(event) => updateDraft(field.key, event.target.value)}
                        rows={field.key.endsWith('Description') || field.key.endsWith('Desc') || field.key.includes('p1') || field.key.includes('p2') || field.key.includes('p3') || field.key.includes('p4') ? 6 : 4}
                        placeholder={field.placeholder}
                        className="min-h-[100px] resize-y"
                      />
                    ) : field.type === 'image' ? (
                      <div className="space-y-2">
                        <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted">
                          {drafts[field.key] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={drafts[field.key]}
                              alt={field.label}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                              No image
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent">
                            <ImagePlus className="h-4 w-4" />
                            Upload image
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                if (file) void uploadImage(field, file);
                                event.target.value = '';
                              }}
                            />
                          </label>
                          {drafts[field.key] && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => updateDraft(field.key, '')}
                            >
                              Remove
                            </Button>
                          )}
                          {uploadingKey === field.key && <Loader2 className="h-4 w-4 animate-spin" />}
                        </div>
                      </div>
                    ) : field.type === 'url' ? (
                      <Input
                        id={`field-${field.key}`}
                        value={drafts[field.key] ?? ''}
                        onChange={(event) => updateDraft(field.key, event.target.value)}
                        placeholder={field.placeholder}
                        className="font-mono text-sm"
                      />
                    ) : (
                      <Input
                        id={`field-${field.key}`}
                        value={drafts[field.key] ?? ''}
                        onChange={(event) => updateDraft(field.key, event.target.value)}
                        placeholder={field.placeholder}
                      />
                    )}

                    {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
                    {field.placeholder && field.type !== 'image' && (
                      <p className="truncate text-[11px] text-muted-foreground/70">
                        Example: {field.placeholder}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex min-h-[400px] items-center justify-center p-10 text-center text-sm text-muted-foreground">
              Select a section to edit its content.
            </div>
          )}
        </section>
      </div>

      {previewOpen && selected && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-3 sm:p-6">
          <div className="mx-auto w-full max-w-6xl rounded-xl bg-card shadow-xl">
            <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-playfair text-xl font-bold">Preview — {selected.name}</h2>
                <p className="text-xs text-muted-foreground">
                  Preview uses unsaved draft values. Published content is shown on the live site after publishing.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-lg border border-border p-1">
                  {(['desktop', 'tablet', 'mobile'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => setPreviewSize(size)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${
                        previewSize === size ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <Button size="icon" variant="ghost" onClick={() => setPreviewOpen(false)} aria-label="Close preview">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div
              className={`mx-auto w-full overflow-hidden border-x border-border bg-white ${
                previewSize === 'mobile' ? 'max-w-[390px]' : previewSize === 'tablet' ? 'max-w-[768px]' : 'max-w-6xl'
              }`}
            >
              <ContentPreview sectionKey={selected.key} locale={locale} drafts={drafts} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}