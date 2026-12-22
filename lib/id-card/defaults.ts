import type { IdCardCategory, IdCardFieldKey, IdCardPreset, IdCardTemplate } from '@/lib/id-card/types';

export const CR80 = { widthMm: 85.6, heightMm: 53.98 } as const;

export const DEFAULT_FRONT_FIELDS: IdCardFieldKey[] = [
  'fullName',
  'roleTitle',
  'cardNumber',
  'department',
  'campus',
];

export const DEFAULT_BACK_FIELDS: IdCardFieldKey[] = [
  'organization',
  'phone',
  'email',
  'address',
  'emergencyContact',
  'joinDate',
  'employmentType',
];

export const PRESET_TEMPLATES: Record<IdCardPreset, IdCardTemplate> = {
  'professional-blue': {
    preset: 'professional-blue',
    widthMm: CR80.widthMm,
    heightMm: CR80.heightMm,
    primary: '#1769D2',
    navy: '#102B50',
    background: '#F3F7FC',
    text: '#172B4D',
    accent: '#1B8A4A',
    showPhoto: true,
    showQr: true,
    showStatus: true,
    frontFields: [...DEFAULT_FRONT_FIELDS],
    backFields: [...DEFAULT_BACK_FIELDS],
    qrForeground: '#102B50',
    qrBackground: '#FFFFFF',
  },
  'minimal-white': {
    preset: 'minimal-white',
    widthMm: CR80.widthMm,
    heightMm: CR80.heightMm,
    primary: '#1F2937',
    navy: '#111827',
    background: '#FFFFFF',
    text: '#111827',
    accent: '#047857',
    showPhoto: true,
    showQr: true,
    showStatus: true,
    frontFields: [...DEFAULT_FRONT_FIELDS],
    backFields: [...DEFAULT_BACK_FIELDS],
    qrForeground: '#111827',
    qrBackground: '#FFFFFF',
  },
  'premium-dark': {
    preset: 'premium-dark',
    widthMm: CR80.widthMm,
    heightMm: CR80.heightMm,
    primary: '#3B82F6',
    navy: '#0B1220',
    background: '#111827',
    text: '#F8FAFC',
    accent: '#34D399',
    showPhoto: true,
    showQr: true,
    showStatus: true,
    frontFields: [...DEFAULT_FRONT_FIELDS],
    backFields: [...DEFAULT_BACK_FIELDS],
    qrForeground: '#0B1220',
    qrBackground: '#FFFFFF',
  },
};

export const DEFAULT_ID_CARD_TEMPLATE: IdCardTemplate = PRESET_TEMPLATES['professional-blue'];

export function categoryLabel(category: IdCardCategory): string {
  if (category === 'student') return 'STUDENT ID';
  if (category === 'teacher') return 'TEACHER ID';
  if (category === 'employee') return 'EMPLOYEE ID';
  if (category === 'guardian') return 'GUARDIAN ID';
  return 'USER ID';
}

export function clampTemplate(input: Partial<IdCardTemplate> | null | undefined): IdCardTemplate {
  const preset = input?.preset && input.preset in PRESET_TEMPLATES ? input.preset : 'professional-blue';
  const base = PRESET_TEMPLATES[preset];
  const front = Array.isArray(input?.frontFields) ? input!.frontFields.filter(isFieldKey) : base.frontFields;
  const back = Array.isArray(input?.backFields) ? input!.backFields.filter(isFieldKey) : base.backFields;
  return {
    ...base,
    ...input,
    preset,
    widthMm: CR80.widthMm,
    heightMm: CR80.heightMm,
    primary: hex(input?.primary, base.primary),
    navy: hex(input?.navy, base.navy),
    background: hex(input?.background, base.background),
    text: hex(input?.text, base.text),
    accent: hex(input?.accent, base.accent),
    showPhoto: input?.showPhoto !== false,
    showQr: input?.showQr !== false,
    showStatus: input?.showStatus !== false,
    frontFields: front.length ? front : [...base.frontFields],
    backFields: back.length ? back : [...base.backFields],
    qrForeground: hex(input?.qrForeground, base.qrForeground),
    qrBackground: hex(input?.qrBackground, base.qrBackground),
  };
}

function isFieldKey(value: unknown): value is IdCardFieldKey {
  return typeof value === 'string' && value in {
    fullName: 1,
    roleTitle: 1,
    cardNumber: 1,
    department: 1,
    campus: 1,
    className: 1,
    academicYear: 1,
    fatherName: 1,
    phone: 1,
    email: 1,
    address: 1,
    emergencyContact: 1,
    joinDate: 1,
    employmentType: 1,
    issueDate: 1,
    expiryDate: 1,
    organization: 1,
    status: 1,
  };
}

function hex(value: unknown, fallback: string) {
  const raw = String(value ?? '').trim();
  return /^#([0-9a-fA-F]{6})$/.test(raw) ? raw : fallback;
}

export function addYearsIso(isoDate: string, years: number) {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    const now = new Date();
    now.setUTCFullYear(now.getUTCFullYear() + years);
    return now.toISOString().slice(0, 10);
  }
  date.setUTCFullYear(date.getUTCFullYear() + years);
  return date.toISOString().slice(0, 10);
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function dateOnly(value: string | null | undefined) {
  const raw = String(value ?? '').trim();
  return raw ? raw.slice(0, 10) : '';
}
