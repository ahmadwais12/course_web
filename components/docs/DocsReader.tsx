'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, FileText, Languages, Search } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import {
  Dropdown,
  EmptyState,
  PortButton,
  SearchBar,
  SectionPanel,
  StatCard,
} from '@/components/ports';
import type { Language } from '@/lib/i18n';
import type { DocSection, PageGuide } from '@/lib/docs';

type DocsReaderProps = {
  kind: 'manual' | 'docs';
  title: Record<Language, string>;
  description: Record<Language, string>;
  sections: DocSection[];
  pages?: PageGuide[];
};

const LANG_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'dr', label: 'دری' },
  { value: 'ps', label: 'پښتو' },
];

const COPY = {
  search: { en: 'Search chapters, pages, or a path…', dr: 'فصل، صفحه یا مسیر را جستجو کنید…', ps: 'فصل، پاڼه یا لار ولټوئ…' },
  language: { en: 'Reading language', dr: 'زبان مطالعه', ps: 'د لوستلو ژبه' },
  handbookMap: { en: 'Handbook map', dr: 'نقشه کتابچه', ps: 'د کتابچې نقشه' },
  why: { en: 'Why this page exists', dr: 'چرا این صفحه وجود دارد', ps: 'دا پاڼه ولې شته' },
  how: { en: 'How a person uses it', dr: 'شخص چگونه از آن استفاده می‌کند', ps: 'څوک یې څنګه کاروي' },
  who: { en: 'Who uses it', dr: 'چه کسی از آن استفاده می‌کند', ps: 'څوک یې کاروي' },
  parts: { en: 'What each part of the page does', dr: 'هر بخش صفحه چه می‌کند', ps: 'د پاڼې هره برخه څه کوي' },
  watch: { en: 'What to watch for', dr: 'به چه توجه کنید', ps: 'څه ته پام وکړئ' },
  related: { en: 'Pages that sit next to it', dr: 'صفحاتی که کنار آن هستند', ps: 'هغه پاڼې چې ورسره نږدې دي' },
  pages: { en: 'Every page, explained', dr: 'هر صفحه، توضیح‌داده‌شده', ps: 'هره پاڼه، تشریح شوې' },
  empty: { en: 'Nothing matched that search. Try a page name, a module, or a path such as /finance.', dr: 'چیزی با این جستجو مطابق نشد. نام صفحه، ماژول یا مسیری مانند /finance را بیازمایید.', ps: 'له دې لټون سره څه برابر نه شول. د پاڼې نوم، ماډل یا لار لکه /finance وازمویئ.' },
  chapters: { en: 'Chapters', dr: 'فصل‌ها', ps: 'فصلونه' },
  catalog: { en: 'Pages explained', dr: 'صفحات توضیح‌شده', ps: 'تشریح شوې پاڼې' },
  languages: { en: 'Languages', dr: 'زبان‌ها', ps: 'ژبې' },
  openPage: { en: 'Open page', dr: 'باز کردن صفحه', ps: 'پاڼه پرانیزئ' },
  allSections: { en: 'All modules', dr: 'همه ماژول‌ها', ps: 'ټول ماډلونه' },
  module: { en: 'Show one module', dr: 'یک ماژول را نشان بده', ps: 'یو ماډل وښایه' },
  family: { en: 'Module', dr: 'ماژول', ps: 'ماډل' },
  handbook: { en: 'Daily handbook', dr: 'کتابچه روزانه', ps: 'ورځنۍ کتابچه' },
  blueprint: { en: 'System blueprint', dr: 'نقشه سیستم', ps: 'د سیسټم نقشه' },
  inspect: { en: 'Page inspection', dr: 'بررسی صفحه', ps: 'د پاڼې کتنه' },
  path: { en: 'Path', dr: 'مسیر', ps: 'لار' },
  screenType: { en: 'Screen type', dr: 'نوع صفحه', ps: 'د پاڼې ډول' },
  cards: { en: 'Cards and summary labels', dr: 'کارت‌ها و برچسب‌های خلاصه', ps: 'کارتونه او لنډیز نښې' },
  columns: { en: 'Table columns', dr: 'ستون‌های جدول', ps: 'د جدول ستونونه' },
  fields: { en: 'Form fields and choices', dr: 'فیلدهای فرم و انتخاب‌ها', ps: 'د فورمې ساحې او انتخابونه' },
  headings: { en: 'Headings on the screen', dr: 'سربرگ‌های روی صفحه', ps: 'په پاڼه کې سرلیکونه' },
  detail: { en: 'Full page information', dr: 'اطلاعات کامل صفحه', ps: 'د پاڼې بشپړ معلومات' },
  setup: { en: 'What must exist first', dr: 'چه چیزی باید اول وجود داشته باشد', ps: 'څه باید لومړی وي' },
};

function pageAnchor(href: string) {
  return `page-${href.replaceAll('/', '-').replace(/^-/, '')}`;
}

const KIND_LABEL: Record<string, Record<Language, string>> = {
  list: { en: 'Working list', dr: 'فهرست کاری', ps: 'کاري لړلیک' },
  page: { en: 'Working page', dr: 'صفحه کاری', ps: 'کاري پاڼه' },
  dashboard: { en: 'Control room', dr: 'اتاق کنترول', ps: 'کنټرول خونه' },
  report: { en: 'Reading report', dr: 'گزارش خواندنی', ps: 'لوستل کېدونکی راپور' },
  settings: { en: 'Settings form', dr: 'فرم تنظیمات', ps: 'د ترتیباتو فورمه' },
  form: { en: 'Create or edit form', dr: 'فرم ایجاد یا ویرایش', ps: 'د جوړولو یا سمون فورمه' },
  portal: { en: 'Portal window', dr: 'پنجره پورتال', ps: 'د پورټل کړکۍ' },
  redirect: { en: 'Redirect path', dr: 'مسیر تغییر مسیر', ps: 'د لېږد لار' },
  hub: { en: 'Report hub', dr: 'مرکز گزارش', ps: 'د راپور مرکز' },
};

function paragraphs(text: string) {
  return text
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function ChipList({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {items.map((item) => (
        <span key={item} className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-foreground">
          {item}
        </span>
      ))}
    </div>
  );
}

export default function DocsReader({
  kind,
  title,
  description,
  sections,
  pages = [],
}: DocsReaderProps) {
  const { lang } = useLanguage();
  const [docLangOverride, setDocLangOverride] = useState<Language | null>(null);
  const [query, setQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const docLang = docLangOverride ?? lang;
  const isRTL = docLang === 'dr' || docLang === 'ps';
  const isManual = kind === 'manual';

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter((section) =>
      [section.title[docLang], section.body[docLang], section.parts?.[docLang], section.title.en, section.body.en]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [sections, query, docLang]);

  const moduleOptions = useMemo(() => {
    const names = [...new Set(pages.map((page) => page.section[docLang]))];
    return [{ value: '', label: COPY.allSections[docLang] }, ...names.map((name) => ({ value: name, label: name }))];
  }, [pages, docLang]);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pages.filter((page) => {
      if (moduleFilter && page.section[docLang] !== moduleFilter) return false;
      if (!q) return true;
      return [
        page.href,
        page.title[docLang],
        page.why[docLang],
        page.how[docLang],
        page.who?.[docLang],
        page.parts?.[docLang],
        page.detail?.[docLang],
        page.setup?.[docLang],
        page.watch?.[docLang],
        page.section[docLang],
        page.title.en,
        page.related.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [pages, query, docLang, moduleFilter]);

  const groupedPages = useMemo(() => {
    const groups = new Map<string, PageGuide[]>();
    for (const page of filteredPages) {
      const key = page.section[docLang];
      const list = groups.get(key) ?? [];
      list.push(page);
      groups.set(key, list);
    }
    return [...groups.entries()];
  }, [filteredPages, docLang]);

  return (
    <div className="w-full min-w-0 space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <section className="w-full overflow-hidden rounded-[28px] border border-border bg-card shadow-card">
        <div
          className={
            isManual
              ? 'bg-[radial-gradient(120%_90%_at_0%_0%,color-mix(in_srgb,var(--brand)_26%,transparent),transparent_58%),linear-gradient(165deg,color-mix(in_srgb,var(--brand)_12%,var(--card)),var(--card)_52%)] px-5 py-7 sm:px-8 sm:py-9'
              : 'bg-[radial-gradient(110%_80%_at_100%_0%,color-mix(in_srgb,var(--brand)_22%,transparent),transparent_55%),linear-gradient(200deg,color-mix(in_srgb,var(--brand)_10%,var(--card)),var(--card)_48%)] px-5 py-7 sm:px-8 sm:py-9'
          }
        >
          <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 flex-1 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {isManual ? <BookOpen size={14} /> : <FileText size={14} />}
                <span>Pouyan</span>
                <span>·</span>
                <span>{isManual ? COPY.handbook[docLang] : COPY.blueprint[docLang]}</span>
              </div>
              <div>
                <h1 className="m-0 text-[30px] font-bold leading-tight tracking-tight text-foreground sm:text-[36px]">
                  {title[docLang]}
                </h1>
                <p className="mt-3 max-w-none text-base leading-8 text-muted-foreground">
                  {description[docLang]}
                </p>
              </div>
            </div>
            <div className="grid w-full gap-3 sm:grid-cols-3 lg:w-[min(100%,520px)]">
              <StatCard label={COPY.chapters[docLang]} value={sections.length} accent="blue" />
              <StatCard label={COPY.catalog[docLang]} value={pages.length} accent="green" />
              <StatCard label={COPY.languages[docLang]} value="EN · دری · پښتو" accent="gold" />
            </div>
          </div>
        </div>
      </section>

      <div className="grid w-full items-start gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="w-full space-y-4 xl:sticky xl:top-4">
          <SectionPanel title={COPY.handbookMap[docLang]} bodyClassName="space-y-3">
            <SearchBar value={query} onChange={setQuery} placeholder={COPY.search[docLang]} />
            <Dropdown
              label={COPY.language[docLang]}
              value={docLang}
              onChange={(value) => setDocLangOverride(value as Language)}
              options={LANG_OPTIONS}
            />
            {pages.length > 0 && (
              <Dropdown
                label={COPY.module[docLang]}
                value={moduleFilter}
                onChange={setModuleFilter}
                options={moduleOptions}
              />
            )}
            <nav className="max-h-[58vh] space-y-1 overflow-y-auto pe-1">
              {filteredSections.map((section, index) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-start gap-2 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <span className="mt-0.5 w-6 shrink-0 text-xs font-semibold">{String(index + 1).padStart(2, '0')}</span>
                  <span>{section.title[docLang]}</span>
                </a>
              ))}
              {pages.length > 0 && (
                <a
                  href="#page-catalog"
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {COPY.pages[docLang]}
                </a>
              )}
            </nav>
          </SectionPanel>
        </aside>

        <div className="min-w-0 w-full space-y-5">
          {filteredSections.length === 0 && filteredPages.length === 0 ? (
            <EmptyState title={COPY.empty[docLang]} />
          ) : (
            filteredSections.map((section, index) => (
              <article
                key={section.id}
                id={section.id}
                className="w-full scroll-mt-6 rounded-[28px] border border-border bg-card p-5 shadow-card sm:p-8"
              >
                <div className="mb-5 flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted text-sm font-bold text-foreground">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                      {section.title[docLang]}
                    </h2>
                    {section.parts && (
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{section.parts[docLang]}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-4 text-[16px] leading-8 text-foreground">
                  {paragraphs(section.body[docLang]).map((part) => (
                    <p key={part.slice(0, 64)}>{part}</p>
                  ))}
                </div>
              </article>
            ))
          )}

          {pages.length > 0 && (
            <section id="page-catalog" className="w-full scroll-mt-6 space-y-4">
              <div className="w-full rounded-[28px] border border-border bg-card px-5 py-6 shadow-card sm:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      {COPY.inspect[docLang]}
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold text-foreground">{COPY.pages[docLang]}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {filteredPages.length} / {pages.length}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Search size={14} />
                    <Languages size={14} />
                  </div>
                </div>
              </div>

              {groupedPages.map(([sectionName, items]) => (
                <div key={sectionName} className="space-y-4">
                  <h3 className="px-1 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    {sectionName}
                  </h3>
                  {items.map((page) => (
                    <article
                      key={page.href}
                      id={pageAnchor(page.href)}
                      className="w-full scroll-mt-6 rounded-[28px] border border-border bg-card p-5 shadow-card sm:p-7"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {page.section[docLang]}
                          </p>
                          <h4 className="mt-1 text-xl font-semibold text-foreground">{page.title[docLang]}</h4>
                          <p className="mt-1 font-mono text-xs text-muted-foreground">{page.href}</p>
                        </div>
                        <Link href={page.href}>
                          <PortButton variant="secondary">{COPY.openPage[docLang]}</PortButton>
                        </Link>
                      </div>

                      <div className="mt-5 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-2xl border border-border p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{COPY.path[docLang]}</p>
                          <p className="mt-2 font-mono text-sm text-foreground">{page.href}</p>
                        </div>
                        <div className="rounded-2xl border border-border p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{COPY.family[docLang]}</p>
                          <p className="mt-2 text-sm text-foreground">{page.section[docLang]}</p>
                        </div>
                        <div className="rounded-2xl border border-border p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{COPY.screenType[docLang]}</p>
                          <p className="mt-2 text-sm text-foreground">
                            {(KIND_LABEL[page.kind || 'page'] || KIND_LABEL.page)[docLang]}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-4 xl:grid-cols-3">
                        <div className="rounded-2xl bg-muted/60 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {COPY.who[docLang]}
                          </p>
                          <p className="mt-2 text-sm leading-7 text-foreground">{page.who?.[docLang]}</p>
                        </div>
                        <div className="rounded-2xl bg-muted/60 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {COPY.why[docLang]}
                          </p>
                          <p className="mt-2 text-sm leading-7 text-foreground">{page.why[docLang]}</p>
                        </div>
                        <div className="rounded-2xl bg-muted/60 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {COPY.watch[docLang]}
                          </p>
                          <p className="mt-2 text-sm leading-7 text-foreground">{page.watch?.[docLang]}</p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-4 xl:grid-cols-2">
                        {page.headings?.length ? (
                          <div className="rounded-2xl border border-border p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{COPY.headings[docLang]}</p>
                            <ChipList items={page.headings} />
                          </div>
                        ) : null}
                        {page.cards?.length ? (
                          <div className="rounded-2xl border border-border p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{COPY.cards[docLang]}</p>
                            <ChipList items={page.cards} />
                          </div>
                        ) : null}
                        {page.columns?.length ? (
                          <div className="rounded-2xl border border-border p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{COPY.columns[docLang]}</p>
                            <ChipList items={page.columns} />
                          </div>
                        ) : null}
                        {page.fields?.length ? (
                          <div className="rounded-2xl border border-border p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{COPY.fields[docLang]}</p>
                            <ChipList items={page.fields} />
                          </div>
                        ) : null}
                      </div>

                      <div className="mt-4 rounded-2xl border border-border p-4 sm:p-5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {COPY.detail[docLang]}
                        </p>
                        <div className="mt-3 space-y-3 text-sm leading-7 text-foreground">
                          {paragraphs(page.detail?.[docLang] || '').map((part) => (
                            <p key={part.slice(0, 72)}>{part}</p>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 rounded-2xl border border-border p-4 sm:p-5">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {COPY.parts[docLang]}
                        </p>
                        <ol className="mt-3 list-decimal space-y-3 ps-5 text-sm leading-7 text-foreground">
                          {paragraphs(page.parts?.[docLang] || '').map((part) => (
                            <li key={part.slice(0, 72)}>{part}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="mt-4 rounded-2xl bg-muted/40 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {COPY.how[docLang]}
                        </p>
                        <p className="mt-2 text-sm leading-7 text-foreground">{page.how[docLang]}</p>
                      </div>

                      {page.setup && (
                        <div className="mt-4 rounded-2xl bg-muted/40 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {COPY.setup[docLang]}
                          </p>
                          <p className="mt-2 text-sm leading-7 text-foreground">{page.setup[docLang]}</p>
                        </div>
                      )}

                      {page.related.length > 0 && (
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            {COPY.related[docLang]}
                          </span>
                          {page.related.map((href) => (
                            <Link
                              key={href}
                              href={href}
                              className="rounded-full border border-border px-3 py-1 text-xs text-primary hover:bg-muted"
                            >
                              {href}
                            </Link>
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
