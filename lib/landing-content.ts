import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export type LandingFeature = { title: string; description: string };
export type LandingModule = { title: string; description: string };
export type LandingDocSection = { title: string; body: string; steps: string[] };
export type LandingFaq = { question: string; answer: string };
export type LandingPageMeta = {
  eyebrow: string;
  title: string;
  description: string;
};

export type LandingContent = {
  eyebrow: string;
  title: string;
  titleAccent: string;
  heroTerms: string[];
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  directoryHeading: string;
  announcement: string;
  heroImageUrl: string;
  features: LandingFeature[];
  modules: LandingModule[];
  highlights: string[];
  /** Per-route marketing copy managed from the dashboard. */
  pages: {
    businesses: LandingPageMeta;
    features: LandingPageMeta;
    modules: LandingPageMeta;
    pricing: LandingPageMeta;
    faq: LandingPageMeta;
    docs: LandingPageMeta;
    download: LandingPageMeta;
    about: LandingPageMeta;
  };
  homeCta: {
    eyebrow: string;
    title: string;
    description: string;
    browseLabel: string;
    loginLabel: string;
  };
  aboutMission: string;
  aboutBody: string;
  docsSections: LandingDocSection[];
  downloadNotes: {
    web: string;
    mobile: string;
    desktop: string;
  };
  faqs: LandingFaq[];
};

export type PlatformStats = {
  institutes: number;
  students: number;
  programs: number;
  classes: number;
};

const SETTINGS_KEY = 'landing_content';

const DEFAULT_PAGE = (eyebrow: string, title: string, description: string): LandingPageMeta => ({
  eyebrow,
  title,
  description,
});

/** First-run copy. Everything here is editable from Dashboard → System → Website. */
export const DEFAULT_LANDING_CONTENT: LandingContent = {
  eyebrow: 'Education Management Information System',
  title: 'Run your institute on one connected platform.',
  titleAccent: 'connected platform',
  heroTerms: ['institute', 'courses', 'students', 'classes', 'attendance', 'finance', 'staff'],
  subtitle:
    'Pouyan brings admissions, students, attendance, academics, finance, HR, and reporting into a single workspace built for schools, academies, and training centers.',
  primaryCta: 'Open an institute',
  secondaryCta: 'Explore the modules',
  directoryHeading: 'Institute directory',
  announcement: '',
  heroImageUrl: '',
  features: [
    {
      title: 'Smart attendance',
      description:
        'Daily attendance for students, teachers, and staff with late tracking and parent visibility.',
    },
    {
      title: 'Financial suite',
      description:
        'Invoices, payments, balances, salaries, and payroll reconciled against real student records.',
    },
    {
      title: 'Academic records',
      description:
        'Classes, exams, grades, and progress analytics kept with each student’s enrollment history.',
    },
    {
      title: 'Staff management',
      description: 'HR directory, contracts, leave, and attendance for every employee and teacher.',
    },
    {
      title: 'Guardian portals',
      description:
        'Each guardian sees only their linked children, with configurable academic and financial access.',
    },
    {
      title: 'Secure by role',
      description:
        'Role-based access control with per-institute isolation and server-side authorization.',
    },
  ],
  modules: [
    { title: 'Student operations', description: 'Enrollment, guardians, attendance, classes, and grades.' },
    { title: 'Human resources', description: 'Staff directory, attendance, payroll, and recruitment.' },
    {
      title: 'Leave & compliance',
      description: 'Leave routing for students and employees plus document compliance.',
    },
    { title: 'Support & engagement', description: 'Support tickets, messages, and announcements.' },
    { title: 'Finance', description: 'Tuition, invoices, payments, and salary tracking.' },
    { title: 'Analytics & reports', description: 'Institute dashboards, exports, and visitor insights.' },
  ],
  highlights: [
    'Role-based access',
    'English · دری · پښتو',
    'Web, mobile & desktop',
    'Real-time analytics',
  ],
  pages: {
    businesses: DEFAULT_PAGE(
      'Directory',
      'Institutes on Pouyan.',
      'Browse published institutes. Open any live profile for programs, classes, timetable, and staff.'
    ),
    features: DEFAULT_PAGE(
      'Features',
      'Built for how an institute actually runs.',
      'Admissions, attendance, academics, finance, HR, and reporting — connected and role-aware.'
    ),
    modules: DEFAULT_PAGE(
      'Modules',
      'Every module shares the same records.',
      'Switch between modules to see what each one covers — students, staff, and finance stay in sync.'
    ),
    pricing: DEFAULT_PAGE(
      'Pricing',
      'Plans with real limits.',
      'Prices, users, storage, branches, and features come from platform configuration — no hidden tiers.'
    ),
    faq: DEFAULT_PAGE(
      'FAQ',
      'Questions, answered.',
      'A few quick answers about the platform.'
    ),
    docs: DEFAULT_PAGE(
      'Guides',
      'Documentation, without the manual.',
      'Short, practical guides for running Pouyan — from the public directory to admin panels and portals.'
    ),
    download: DEFAULT_PAGE(
      'Clients',
      'Take Pouyan to every screen.',
      'One account, three clients — browser, mobile, and Windows desktop.'
    ),
    about: DEFAULT_PAGE(
      'About',
      'Software that keeps an institute in step.',
      'Pouyan connects students, staff, finance, and reporting — with clear records on web, mobile, and desktop.'
    ),
  },
  homeCta: {
    eyebrow: 'A better day starts here',
    title: 'Bring your institute into sync.',
    description: 'Sign in to your workspace or explore institutes already on Pouyan Education.',
    browseLabel: 'Browse institutes',
    loginLabel: 'Sign in',
  },
  aboutMission:
    'We build software for education teams who need clear records, multilingual support, and tools that work on the website, mobile app, and desktop EXE.',
  aboutBody:
    'Instead of stitching together spreadsheets and disconnected tools, Pouyan gives each institute one place where admissions, academics, finance, HR, and reporting agree with each other — and where access is scoped by role.',
  docsSections: [
    {
      title: 'Get started',
      body: 'Open the homepage, choose your business and program duration, then sign in. Admins create users and roles from Users & Security.',
      steps: ['Pick an institute from the directory', 'Choose a program duration', 'Sign in with your account'],
    },
    {
      title: 'Businesses & branches',
      body: 'Create a central business, add branches, and publish the public profile URL.',
      steps: ['Create the central business', 'Add branches under it', 'Publish to make the profile live'],
    },
    {
      title: 'Academics & portals',
      body: 'Classes, programs, attendance, and grades feed student, teacher, employee, and guardian portals.',
      steps: ['Set up classes and programs', 'Enroll students', 'Invite guardians to the portal'],
    },
    {
      title: 'Clients',
      body: 'Run Pouyan in any modern browser, on the Flutter mobile app, or with the Windows desktop EXE.',
      steps: ['Use the web app anywhere', 'Install mobile from your release channel', 'Deploy the EXE on lab PCs'],
    },
  ],
  downloadNotes: {
    web: 'Use Pouyan in any modern browser. No install required, and updates ship instantly.',
    mobile: 'Flutter client for phones and tablets. Install from your institute’s internal release channel.',
    desktop: 'Windows desktop client for campus labs and office PCs. Counts as Desktop EXE in System Viewer.',
  },
  faqs: [
    {
      question: 'What is Pouyan?',
      answer:
        'Pouyan is an Education Management Information System for schools, academies, and training centers.',
    },
    {
      question: 'Do institutes get a public page?',
      answer:
        'Yes. Published businesses appear in the directory with photos, programs, classes, timetable, and staff.',
    },
    {
      question: 'Which clients are supported?',
      answer:
        'Web browser, Flutter mobile app, and Windows desktop EXE for campus labs and office PCs.',
    },
  ],
};

function cleanText(value: unknown, fallback: string, max = 400) {
  const text = typeof value === 'string' ? value.trim() : '';
  return text ? text.slice(0, max) : fallback;
}

function cleanList<T extends { title: string; description: string }>(
  value: unknown,
  fallback: T[],
  max = 8
): T[] {
  if (!Array.isArray(value)) return fallback;
  const rows = value
    .map((item) => {
      const row = (item ?? {}) as Record<string, unknown>;
      const title = typeof row.title === 'string' ? row.title.trim() : '';
      const description = typeof row.description === 'string' ? row.description.trim() : '';
      return title ? ({ title: title.slice(0, 120), description: description.slice(0, 320) } as T) : null;
    })
    .filter((item): item is T => Boolean(item))
    .slice(0, max);
  return rows.length ? rows : fallback;
}

function cleanPageMeta(value: unknown, fallback: LandingPageMeta): LandingPageMeta {
  const row = (value ?? {}) as Record<string, unknown>;
  return {
    eyebrow: cleanText(row.eyebrow, fallback.eyebrow, 80),
    title: cleanText(row.title, fallback.title, 160),
    description: cleanText(row.description, fallback.description, 480),
  };
}

function cleanDocs(value: unknown, fallback: LandingDocSection[]): LandingDocSection[] {
  if (!Array.isArray(value)) return fallback;
  const rows = value
    .map((item) => {
      const row = (item ?? {}) as Record<string, unknown>;
      const title = typeof row.title === 'string' ? row.title.trim() : '';
      const body = typeof row.body === 'string' ? row.body.trim() : '';
      const steps = Array.isArray(row.steps)
        ? row.steps.map((s) => String(s ?? '').trim()).filter(Boolean).slice(0, 6)
        : [];
      return title ? { title: title.slice(0, 120), body: body.slice(0, 600), steps } : null;
    })
    .filter((item): item is LandingDocSection => Boolean(item))
    .slice(0, 8);
  return rows.length ? rows : fallback;
}

function cleanFaqs(value: unknown, fallback: LandingFaq[]): LandingFaq[] {
  if (!Array.isArray(value)) return fallback;
  const rows = value
    .map((item) => {
      const row = (item ?? {}) as Record<string, unknown>;
      const question = typeof row.question === 'string' ? row.question.trim() : '';
      const answer = typeof row.answer === 'string' ? row.answer.trim() : '';
      return question ? { question: question.slice(0, 160), answer: answer.slice(0, 600) } : null;
    })
    .filter((item): item is LandingFaq => Boolean(item))
    .slice(0, 10);
  return rows.length ? rows : fallback;
}

export function normalizeContent(source: Partial<LandingContent>): LandingContent {
  const pagesSource = (source.pages ?? {}) as Partial<LandingContent['pages']>;
  const notes = (source.downloadNotes ?? {}) as Partial<LandingContent['downloadNotes']>;
  const homeCta = (source.homeCta ?? {}) as Partial<LandingContent['homeCta']>;
  return {
    eyebrow: cleanText(source.eyebrow, DEFAULT_LANDING_CONTENT.eyebrow, 120),
    title: cleanText(source.title, DEFAULT_LANDING_CONTENT.title, 160),
    titleAccent:
      typeof source.titleAccent === 'string'
        ? source.titleAccent.trim().slice(0, 80)
        : DEFAULT_LANDING_CONTENT.titleAccent,
    heroTerms: Array.isArray(source.heroTerms)
      ? source.heroTerms.map((term) => String(term ?? '').trim().slice(0, 40)).filter(Boolean).slice(0, 12)
      : DEFAULT_LANDING_CONTENT.heroTerms,
    subtitle: cleanText(source.subtitle, DEFAULT_LANDING_CONTENT.subtitle, 480),
    primaryCta: cleanText(source.primaryCta, DEFAULT_LANDING_CONTENT.primaryCta, 60),
    secondaryCta: cleanText(source.secondaryCta, DEFAULT_LANDING_CONTENT.secondaryCta, 60),
    directoryHeading: cleanText(
      source.directoryHeading,
      DEFAULT_LANDING_CONTENT.directoryHeading,
      80
    ),
    announcement:
      typeof source.announcement === 'string' ? source.announcement.trim().slice(0, 200) : '',
    heroImageUrl:
      typeof source.heroImageUrl === 'string' ? source.heroImageUrl.trim().slice(0, 500) : '',
    features: cleanList(source.features, DEFAULT_LANDING_CONTENT.features, 6),
    modules: cleanList(source.modules, DEFAULT_LANDING_CONTENT.modules, 6),
    highlights: Array.isArray(source.highlights)
      ? source.highlights
          .map((item) => String(item ?? '').trim().slice(0, 60))
          .filter(Boolean)
          .slice(0, 4)
      : DEFAULT_LANDING_CONTENT.highlights,
    pages: {
      businesses: cleanPageMeta(pagesSource.businesses, DEFAULT_LANDING_CONTENT.pages.businesses),
      features: cleanPageMeta(pagesSource.features, DEFAULT_LANDING_CONTENT.pages.features),
      modules: cleanPageMeta(pagesSource.modules, DEFAULT_LANDING_CONTENT.pages.modules),
      pricing: cleanPageMeta(pagesSource.pricing, DEFAULT_LANDING_CONTENT.pages.pricing),
      faq: cleanPageMeta(pagesSource.faq, DEFAULT_LANDING_CONTENT.pages.faq),
      docs: cleanPageMeta(pagesSource.docs, DEFAULT_LANDING_CONTENT.pages.docs),
      download: cleanPageMeta(pagesSource.download, DEFAULT_LANDING_CONTENT.pages.download),
      about: cleanPageMeta(pagesSource.about, DEFAULT_LANDING_CONTENT.pages.about),
    },
    homeCta: {
      eyebrow: cleanText(homeCta.eyebrow, DEFAULT_LANDING_CONTENT.homeCta.eyebrow, 100),
      title: cleanText(homeCta.title, DEFAULT_LANDING_CONTENT.homeCta.title, 160),
      description: cleanText(homeCta.description, DEFAULT_LANDING_CONTENT.homeCta.description, 480),
      browseLabel: cleanText(homeCta.browseLabel, DEFAULT_LANDING_CONTENT.homeCta.browseLabel, 60),
      loginLabel: cleanText(homeCta.loginLabel, DEFAULT_LANDING_CONTENT.homeCta.loginLabel, 60),
    },
    aboutMission: cleanText(source.aboutMission, DEFAULT_LANDING_CONTENT.aboutMission, 480),
    aboutBody: cleanText(source.aboutBody, DEFAULT_LANDING_CONTENT.aboutBody, 800),
    docsSections: cleanDocs(source.docsSections, DEFAULT_LANDING_CONTENT.docsSections),
    downloadNotes: {
      web: cleanText(notes.web, DEFAULT_LANDING_CONTENT.downloadNotes.web, 320),
      mobile: cleanText(notes.mobile, DEFAULT_LANDING_CONTENT.downloadNotes.mobile, 320),
      desktop: cleanText(notes.desktop, DEFAULT_LANDING_CONTENT.downloadNotes.desktop, 320),
    },
    faqs: cleanFaqs(source.faqs, DEFAULT_LANDING_CONTENT.faqs),
  };
}

export async function getLandingContent(): Promise<LandingContent> {
  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from('settings')
      .select('value')
      .eq('key', SETTINGS_KEY)
      .is('tenant_id', null)
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !data?.value) return DEFAULT_LANDING_CONTENT;
    return normalizeContent(JSON.parse(String(data.value)) as Partial<LandingContent>);
  } catch {
    return DEFAULT_LANDING_CONTENT;
  }
}

export async function saveLandingContent(content: LandingContent): Promise<LandingContent> {
  const admin = createSupabaseAdminClient();
  const normalized = normalizeContent(content);
  const payload = {
    key: SETTINGS_KEY,
    value: JSON.stringify(normalized),
    category: 'website',
    tenant_id: null,
    updated_at: new Date().toISOString(),
  };

  const { data: existing, error: readError } = await admin
    .from('settings')
    .select('id')
    .eq('key', SETTINGS_KEY)
    .is('tenant_id', null)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (readError) throw new Error(readError.message);

  if (existing?.id) {
    const { error } = await admin.from('settings').update(payload).eq('id', existing.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await admin
      .from('settings')
      .insert({ ...payload, created_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
  }

  return normalized;
}

/** Real, platform-wide counts for the landing hero — never invented. */
export async function getPlatformStats(): Promise<PlatformStats> {
  try {
    const admin = createSupabaseAdminClient();
    const [instituteRes, studentRes, programRes, classRes] = await Promise.all([
      admin
        .from('tenants')
        .select('*', { head: true, count: 'exact' })
        .eq('organization_type', 'central')
        .eq('is_active', true),
      admin.from('students').select('*', { head: true, count: 'exact' }),
      admin.from('programs').select('*', { head: true, count: 'exact' }),
      admin.from('classes').select('*', { head: true, count: 'exact' }),
    ]);
    return {
      institutes: instituteRes.error ? 0 : instituteRes.count ?? 0,
      students: studentRes.error ? 0 : studentRes.count ?? 0,
      programs: programRes.error ? 0 : programRes.count ?? 0,
      classes: classRes.error ? 0 : classRes.count ?? 0,
    };
  } catch {
    return { institutes: 0, students: 0, programs: 0, classes: 0 };
  }
}
