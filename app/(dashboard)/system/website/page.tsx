'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Trash2 } from 'lucide-react';
import {
  ErrorBanner,
  InputField,
  PageHeader,
  PortButton,
  SectionPanel,
  SegmentedControl,
  Skeleton,
  TextAreaField,
} from '@/components/ports';
import { toast } from '@/components/ui/Toast';
import type { LandingContent, LandingPageMeta } from '@/lib/landing-content';

const TABS = [
  { value: 'home', label: 'Home' },
  { value: 'features', label: 'Features' },
  { value: 'modules', label: 'Modules' },
  { value: 'pricing', label: 'Pricing' },
  { value: 'docs', label: 'Docs' },
  { value: 'download', label: 'Download' },
  { value: 'about', label: 'About' },
  { value: 'businesses', label: 'Businesses' },
  { value: 'faq', label: 'FAQ' },
] as const;

type Tab = (typeof TABS)[number]['value'];

const PAGE_KEYS = [
  'features',
  'modules',
  'pricing',
  'docs',
  'download',
  'about',
  'businesses',
  'faq',
] as const;

const PREVIEW: Record<Tab, string> = {
  home: '/',
  features: '/features',
  modules: '/modules',
  pricing: '/pricing',
  docs: '/docs',
  download: '/download',
  about: '/about',
  businesses: '/businesses',
  faq: '/',
};

const EMPTY_FEATURE = { title: '', description: '' };
const EMPTY_DOC = { title: '', body: '', steps: [] as string[] };
const EMPTY_FAQ = { question: '', answer: '' };

function PageMetaFields({
  meta,
  onChange,
}: {
  meta: LandingPageMeta;
  onChange: (patch: Partial<LandingPageMeta>) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <InputField
        label="Eyebrow"
        value={meta.eyebrow}
        onChange={(e) => onChange({ eyebrow: e.target.value })}
        hint="Small label above the headline"
        containerClassName="sm:col-span-2"
      />
      <InputField
        label="Page title"
        value={meta.title}
        onChange={(e) => onChange({ title: e.target.value })}
        containerClassName="sm:col-span-2"
      />
      <div className="sm:col-span-2">
        <TextAreaField
          label="Page description"
          value={meta.description}
          onChange={(e) => onChange({ description: e.target.value })}
          rows={3}
        />
      </div>
    </div>
  );
}

export default function WebsiteContentPage() {
  const [content, setContent] = useState<LandingContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState<Tab>('home');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/system/landing');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load website content');
      setContent(data.content as LandingContent);
      setDirty(false);
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to load website content';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const update = (patch: Partial<LandingContent>) => {
    setContent((prev) => (prev ? { ...prev, ...patch } : prev));
    setDirty(true);
  };

  const updatePage = (key: (typeof PAGE_KEYS)[number], patch: Partial<LandingPageMeta>) => {
    setContent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: {
          ...prev.pages,
          [key]: { ...prev.pages[key], ...patch },
        },
      };
    });
    setDirty(true);
  };

  const updateFeature = (index: number, patch: { title?: string; description?: string }) => {
    setContent((prev) => {
      if (!prev) return prev;
      const features = prev.features.map((item, i) => (i === index ? { ...item, ...patch } : item));
      return { ...prev, features };
    });
    setDirty(true);
  };

  const updateModule = (index: number, patch: { title?: string; description?: string }) => {
    setContent((prev) => {
      if (!prev) return prev;
      const modules = prev.modules.map((item, i) => (i === index ? { ...item, ...patch } : item));
      return { ...prev, modules };
    });
    setDirty(true);
  };

  const updateHighlight = (index: number, value: string) => {
    setContent((prev) => {
      if (!prev) return prev;
      const highlights = prev.highlights.map((item, i) => (i === index ? value : item));
      return { ...prev, highlights };
    });
    setDirty(true);
  };

  const save = async () => {
    if (!content) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/system/landing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save website content');
      setContent(data.content as LandingContent);
      setDirty(false);
      toast.success('Website content saved — public pages update instantly');
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to save website content';
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !content) {
    return (
      <div className="min-w-0 space-y-4 animate-fade-up">
        <PageHeader
          title="Website pages"
          description="Loading published marketing content…"
        />
        {error && <ErrorBanner message={error} />}
        <SectionPanel title="Content">
          <div className="space-y-3">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        </SectionPanel>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-4 animate-fade-up">
      <PageHeader
        title="Website pages"
        description="Manage copy for every public page: home, businesses, features, modules, pricing, docs, download, and about."
        pill={dirty ? 'UNSAVED' : 'LIVE'}
        pillTone={dirty ? 'neutral' : 'live'}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={PREVIEW[tab]}
              target="_blank"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-4 text-sm font-semibold text-foreground/80 transition hover:bg-muted"
            >
              Preview
              <ExternalLink size={14} />
            </Link>
            <PortButton variant="primary" onClick={() => void save()} disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </PortButton>
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="overflow-x-auto pb-1">
        <SegmentedControl
          value={tab}
          onChange={(v) => setTab(v as Tab)}
          options={[...TABS]}
          className="w-max"
        />
      </div>

      {tab === 'home' ? (
        <>
          <SectionPanel
            title="Home hero"
            description="Brand, headline, subtitle, and buttons on the public homepage."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                label="Eyebrow"
                value={content.eyebrow}
                onChange={(e) => update({ eyebrow: e.target.value })}
                containerClassName="sm:col-span-2"
              />
              <InputField
                label="Headline"
                value={content.title}
                onChange={(e) => update({ title: e.target.value })}
                containerClassName="sm:col-span-2"
              />
              <InputField
                label="Highlighted words"
                value={content.titleAccent}
                onChange={(e) => update({ titleAccent: e.target.value })}
                hint="Exact words inside the headline to color"
                containerClassName="sm:col-span-2"
              />
              <div className="sm:col-span-2">
                <TextAreaField
                  label="Headline rotation terms"
                  value={content.heroTerms.join('\n')}
                  onChange={(e) =>
                    update({
                      heroTerms: e.target.value
                        .split('\n')
                        .map((term) => term.trim())
                        .filter(Boolean),
                    })
                  }
                  hint="One term per line. Put the current headline word first; the remaining terms rotate in its place."
                  rows={4}
                />
              </div>
              <div className="sm:col-span-2">
                <TextAreaField
                  label="Subtitle"
                  value={content.subtitle}
                  onChange={(e) => update({ subtitle: e.target.value })}
                  rows={3}
                />
              </div>
              <InputField
                label="Primary button"
                value={content.primaryCta}
                onChange={(e) => update({ primaryCta: e.target.value })}
              />
              <InputField
                label="Secondary button"
                value={content.secondaryCta}
                onChange={(e) => update({ secondaryCta: e.target.value })}
              />
              <InputField
                label="Directory heading"
                value={content.directoryHeading}
                onChange={(e) => update({ directoryHeading: e.target.value })}
              />
              <InputField
                label="Announcement bar"
                value={content.announcement}
                onChange={(e) => update({ announcement: e.target.value })}
                hint="Leave empty to hide"
              />
              <InputField
                label="Hero image URL"
                value={content.heroImageUrl}
                onChange={(e) => update({ heroImageUrl: e.target.value })}
                placeholder="https://…"
                containerClassName="sm:col-span-2"
              />
            </div>
          </SectionPanel>

          <SectionPanel
            title="Closing callout"
            description="Final heading and actions shown near the bottom of the homepage."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                label="Eyebrow"
                value={content.homeCta.eyebrow}
                onChange={(e) => update({ homeCta: { ...content.homeCta, eyebrow: e.target.value } })}
              />
              <InputField
                label="Headline"
                value={content.homeCta.title}
                onChange={(e) => update({ homeCta: { ...content.homeCta, title: e.target.value } })}
              />
              <div className="sm:col-span-2">
                <TextAreaField
                  label="Description"
                  value={content.homeCta.description}
                  onChange={(e) => update({ homeCta: { ...content.homeCta, description: e.target.value } })}
                  rows={3}
                />
              </div>
              <InputField
                label="Browse button"
                value={content.homeCta.browseLabel}
                onChange={(e) => update({ homeCta: { ...content.homeCta, browseLabel: e.target.value } })}
              />
              <InputField
                label="Sign-in button"
                value={content.homeCta.loginLabel}
                onChange={(e) => update({ homeCta: { ...content.homeCta, loginLabel: e.target.value } })}
              />
            </div>
          </SectionPanel>

          <SectionPanel
            title="Highlight chips"
            description="Short labels under the hero."
            headerRight={
              <PortButton
                variant="ghost"
                onClick={() =>
                  update({ highlights: [...content.highlights, 'New highlight'].slice(0, 4) })
                }
                disabled={content.highlights.length >= 4}
              >
                Add chip
              </PortButton>
            }
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {content.highlights.map((item, index) => (
                <div key={index} className="flex items-end gap-2">
                  <InputField
                    label={`Chip ${index + 1}`}
                    value={item}
                    onChange={(e) => updateHighlight(index, e.target.value)}
                    containerClassName="flex-1"
                  />
                  <PortButton
                    variant="ghost"
                    aria-label="Remove chip"
                    onClick={() =>
                      update({ highlights: content.highlights.filter((_, i) => i !== index) })
                    }
                  >
                    <Trash2 size={16} />
                  </PortButton>
                </div>
              ))}
            </div>
          </SectionPanel>
        </>
      ) : null}

      {tab === 'features' ? (
        <>
          <SectionPanel title="Features page header">
            <PageMetaFields
              meta={content.pages.features}
              onChange={(patch) => updatePage('features', patch)}
            />
          </SectionPanel>
          <SectionPanel
            title="Feature list"
            description="Up to six capabilities shown on Home and Features."
            headerRight={
              <PortButton
                variant="ghost"
                onClick={() =>
                  update({
                    features: [...content.features, { ...EMPTY_FEATURE }].slice(0, 6),
                  })
                }
                disabled={content.features.length >= 6}
              >
                Add feature
              </PortButton>
            }
          >
            <div className="space-y-4">
              {content.features.map((feature, index) => (
                <div
                  key={index}
                  className="grid gap-3 rounded-2xl border border-border bg-muted/30 p-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end"
                >
                  <InputField
                    label={`Feature ${index + 1}`}
                    value={feature.title}
                    onChange={(e) => updateFeature(index, { title: e.target.value })}
                  />
                  <InputField
                    label="Description"
                    value={feature.description}
                    onChange={(e) => updateFeature(index, { description: e.target.value })}
                  />
                  <PortButton
                    variant="ghost"
                    onClick={() =>
                      update({ features: content.features.filter((_, i) => i !== index) })
                    }
                  >
                    <Trash2 size={16} />
                  </PortButton>
                </div>
              ))}
            </div>
          </SectionPanel>
        </>
      ) : null}

      {tab === 'modules' ? (
        <>
          <SectionPanel title="Modules page header">
            <PageMetaFields
              meta={content.pages.modules}
              onChange={(patch) => updatePage('modules', patch)}
            />
          </SectionPanel>
          <SectionPanel
            title="Module list"
            headerRight={
              <PortButton
                variant="ghost"
                onClick={() =>
                  update({ modules: [...content.modules, { ...EMPTY_FEATURE }].slice(0, 6) })
                }
                disabled={content.modules.length >= 6}
              >
                Add module
              </PortButton>
            }
          >
            <div className="space-y-4">
              {content.modules.map((item, index) => (
                <div
                  key={index}
                  className="grid gap-3 rounded-2xl border border-border bg-muted/30 p-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end"
                >
                  <InputField
                    label={`Module ${index + 1}`}
                    value={item.title}
                    onChange={(e) => updateModule(index, { title: e.target.value })}
                  />
                  <InputField
                    label="Description"
                    value={item.description}
                    onChange={(e) => updateModule(index, { description: e.target.value })}
                  />
                  <PortButton
                    variant="ghost"
                    onClick={() =>
                      update({ modules: content.modules.filter((_, i) => i !== index) })
                    }
                  >
                    <Trash2 size={16} />
                  </PortButton>
                </div>
              ))}
            </div>
          </SectionPanel>
        </>
      ) : null}

      {tab === 'pricing' ? (
        <SectionPanel
          title="Pricing page"
          description="Plan cards still come from Ports → Plans. Edit the page headline here."
        >
          <PageMetaFields
            meta={content.pages.pricing}
            onChange={(patch) => updatePage('pricing', patch)}
          />
        </SectionPanel>
      ) : null}

      {tab === 'businesses' ? (
        <SectionPanel
          title="Businesses directory page"
          description="Directory listings come from published businesses. Edit the page headline here."
        >
          <PageMetaFields
            meta={content.pages.businesses}
            onChange={(patch) => updatePage('businesses', patch)}
          />
        </SectionPanel>
      ) : null}

      {tab === 'docs' ? (
        <>
          <SectionPanel title="Docs page header">
            <PageMetaFields
              meta={content.pages.docs}
              onChange={(patch) => updatePage('docs', patch)}
            />
          </SectionPanel>
          <SectionPanel
            title="Guide sections"
            headerRight={
              <PortButton
                variant="ghost"
                onClick={() =>
                  update({
                    docsSections: [...content.docsSections, { ...EMPTY_DOC }].slice(0, 8),
                  })
                }
                disabled={content.docsSections.length >= 8}
              >
                Add section
              </PortButton>
            }
          >
            <div className="space-y-4">
              {content.docsSections.map((section, index) => (
                <div key={index} className="space-y-3 rounded-2xl border border-border bg-muted/30 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <InputField
                      label={`Section ${index + 1} title`}
                      value={section.title}
                      onChange={(e) => {
                        const docsSections = content.docsSections.map((item, i) =>
                          i === index ? { ...item, title: e.target.value } : item
                        );
                        update({ docsSections });
                      }}
                      containerClassName="flex-1"
                    />
                    <PortButton
                      variant="ghost"
                      className="mt-6"
                      onClick={() =>
                        update({
                          docsSections: content.docsSections.filter((_, i) => i !== index),
                        })
                      }
                    >
                      <Trash2 size={16} />
                    </PortButton>
                  </div>
                  <TextAreaField
                    label="Body"
                    value={section.body}
                    onChange={(e) => {
                      const docsSections = content.docsSections.map((item, i) =>
                        i === index ? { ...item, body: e.target.value } : item
                      );
                      update({ docsSections });
                    }}
                    rows={3}
                  />
                  <TextAreaField
                    label="Steps (one per line)"
                    value={section.steps.join('\n')}
                    onChange={(e) => {
                      const steps = e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      const docsSections = content.docsSections.map((item, i) =>
                        i === index ? { ...item, steps } : item
                      );
                      update({ docsSections });
                    }}
                    rows={3}
                  />
                </div>
              ))}
            </div>
          </SectionPanel>
        </>
      ) : null}

      {tab === 'download' ? (
        <>
          <SectionPanel title="Download page header">
            <PageMetaFields
              meta={content.pages.download}
              onChange={(patch) => updatePage('download', patch)}
            />
          </SectionPanel>
          <SectionPanel title="Client notes">
            <div className="grid gap-4">
              <TextAreaField
                label="Website"
                value={content.downloadNotes.web}
                onChange={(e) =>
                  update({
                    downloadNotes: { ...content.downloadNotes, web: e.target.value },
                  })
                }
                rows={2}
              />
              <TextAreaField
                label="Mobile app"
                value={content.downloadNotes.mobile}
                onChange={(e) =>
                  update({
                    downloadNotes: { ...content.downloadNotes, mobile: e.target.value },
                  })
                }
                rows={2}
              />
              <TextAreaField
                label="Desktop EXE"
                value={content.downloadNotes.desktop}
                onChange={(e) =>
                  update({
                    downloadNotes: { ...content.downloadNotes, desktop: e.target.value },
                  })
                }
                rows={2}
              />
            </div>
          </SectionPanel>
        </>
      ) : null}

      {tab === 'about' ? (
        <>
          <SectionPanel title="About page header">
            <PageMetaFields
              meta={content.pages.about}
              onChange={(patch) => updatePage('about', patch)}
            />
          </SectionPanel>
          <SectionPanel title="Mission & story">
            <div className="grid gap-4">
              <TextAreaField
                label="Mission"
                value={content.aboutMission}
                onChange={(e) => update({ aboutMission: e.target.value })}
                rows={3}
              />
              <TextAreaField
                label="About body"
                value={content.aboutBody}
                onChange={(e) => update({ aboutBody: e.target.value })}
                rows={4}
              />
            </div>
          </SectionPanel>
        </>
      ) : null}

      {tab === 'faq' ? (
        <>
          <SectionPanel title="Homepage FAQ heading">
            <PageMetaFields
              meta={content.pages.faq}
              onChange={(patch) => updatePage('faq', patch)}
            />
          </SectionPanel>
          <SectionPanel
            title="FAQs"
            description="Shown on the homepage (and can be reused on Pricing)."
            headerRight={
              <PortButton
                variant="ghost"
                onClick={() =>
                  update({ faqs: [...content.faqs, { ...EMPTY_FAQ }].slice(0, 10) })
                }
                disabled={content.faqs.length >= 10}
              >
                Add FAQ
              </PortButton>
            }
          >
            <div className="space-y-4">
              {content.faqs.map((faq, index) => (
                <div key={index} className="space-y-3 rounded-2xl border border-border bg-muted/30 p-4">
                  <div className="flex items-start gap-2">
                    <InputField
                      label={`Question ${index + 1}`}
                      value={faq.question}
                      onChange={(e) => {
                        const faqs = content.faqs.map((item, i) =>
                          i === index ? { ...item, question: e.target.value } : item
                        );
                        update({ faqs });
                      }}
                      containerClassName="flex-1"
                    />
                    <PortButton
                      variant="ghost"
                      className="mt-6"
                      onClick={() =>
                        update({ faqs: content.faqs.filter((_, i) => i !== index) })
                      }
                    >
                      <Trash2 size={16} />
                    </PortButton>
                  </div>
                  <TextAreaField
                    label="Answer"
                    value={faq.answer}
                    onChange={(e) => {
                      const faqs = content.faqs.map((item, i) =>
                        i === index ? { ...item, answer: e.target.value } : item
                      );
                      update({ faqs });
                    }}
                    rows={3}
                  />
                </div>
              ))}
            </div>
          </SectionPanel>
        </>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground shadow-card">
        <span>{dirty ? 'You have unsaved changes.' : 'Published content is up to date.'}</span>
        <PortButton variant="primary" onClick={() => void save()} disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </PortButton>
      </div>
    </div>
  );
}
