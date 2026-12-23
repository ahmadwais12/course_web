/** Shared ID card types for people cards, templates, and public verification. */

export const ID_CARD_CATEGORIES = ['student', 'teacher', 'employee', 'guardian', 'user'] as const;
export type IdCardCategory = (typeof ID_CARD_CATEGORIES)[number];

export const ID_CARD_SOURCE_TABLES = ['students', 'teachers', 'staff', 'parents', 'users'] as const;
export type IdCardSourceTable = (typeof ID_CARD_SOURCE_TABLES)[number];

export type IdCardOrg = {
  name: string;
  tagline: string;
  logoUrl: string;
  phone: string;
  email: string;
  address: string;
};

export type IdCardPerson = {
  key: string;
  sourceTable: IdCardSourceTable;
  sourceId: string;
  tenantId: string | null;
  category: IdCardCategory;
  categoryLabel: string;
  fullName: string;
  cardNumber: string;
  roleTitle: string;
  department: string;
  campus: string;
  photoUrl: string | null;
  status: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  emergencyContact: string | null;
  fatherName: string | null;
  joinDate: string | null;
  employmentType: string | null;
  className: string | null;
  academicYear: string | null;
  issueDate: string;
  expiryDate: string;
  verifyToken: string;
  organization: IdCardOrg;
};

export type IdCardPublicView = {
  valid: boolean;
  reason?: string;
  fullName: string;
  cardNumber: string;
  categoryLabel: string;
  organization: string;
  photoUrl: string | null;
  status: string;
  expiryDate: string;
  issueDate: string;
};

export const ID_CARD_PRESET_IDS = [
  'professional-blue',
  'minimal-white',
  'premium-dark',
  'emerald-campus',
  'royal-navy',
  'crimson-institute',
  'gold-crest',
  'teal-horizon',
  'violet-academy',
  'slate-modern',
  'coral-warm',
  'forest-green',
  'ocean-cyan',
  'midnight-indigo',
  'sandstone',
  'rose-quartz',
  'graphite',
  'amber-scholar',
  'ice-blue',
  'burgundy',
  'olive-classic',
  'copper-line',
  'skyline',
  'charcoal-gold',
  'mint-fresh',
  'plum-night',
  'steel-blue',
  'cherry',
  'deep-teal',
  'ivory-navy',
  'sunset',
  'arctic',
  'maroon-classic',
  'lime-edge',
] as const;

export type IdCardPreset = (typeof ID_CARD_PRESET_IDS)[number];

export const ID_CARD_LAYOUT_IDS = [
  'classic',
  'banner',
  'split',
  'centered',
  'stripe',
  'footer',
  'diagonal',
  'compact',
  'badge',
  'frame',
  'p-classic',
  'p-banner',
  'p-split',
  'p-centered',
  'p-badge',
  'p-footer',
  'p-frame',
  'p-stripe',
  'tall',
  'pillar',
] as const;

export const ID_CARD_PORTRAIT_LAYOUT_IDS = [
  'p-classic',
  'p-banner',
  'p-split',
  'p-centered',
  'p-badge',
  'p-footer',
  'p-frame',
  'p-stripe',
  'tall',
  'pillar',
] as const;

export type IdCardLayout = (typeof ID_CARD_LAYOUT_IDS)[number];

export const ID_CARD_FONT_IDS = ['inter', 'segoe', 'arial', 'georgia', 'times', 'naskh', 'courier'] as const;
export type IdCardFontId = (typeof ID_CARD_FONT_IDS)[number];

export type IdCardFieldKey =
  | 'fullName'
  | 'roleTitle'
  | 'cardNumber'
  | 'department'
  | 'campus'
  | 'className'
  | 'academicYear'
  | 'fatherName'
  | 'phone'
  | 'email'
  | 'address'
  | 'emergencyContact'
  | 'joinDate'
  | 'employmentType'
  | 'issueDate'
  | 'expiryDate'
  | 'organization'
  | 'status';

export type IdCardTemplate = {
  preset: IdCardPreset;
  layout: IdCardLayout;
  widthMm: number;
  heightMm: number;
  primary: string;
  navy: string;
  background: string;
  text: string;
  accent: string;
  nameColor: string;
  headerColor: string;
  labelColor: string;
  iconColor: string;
  categoryColor: string;
  statusTextColor: string;
  footerTextColor: string;
  photoBorderColor: string;
  fontFamily: IdCardFontId;
  nameFontMm: number;
  bodyFontMm: number;
  headerFontMm: number;
  metaFontMm: number;
  labelFontMm: number;
  categoryFontMm: number;
  statusFontMm: number;
  iconSizeMm: number;
  nameFontWeight: number;
  bodyFontWeight: number;
  showPhoto: boolean;
  showQr: boolean;
  showStatus: boolean;
  showIcons: boolean;
  frontFields: IdCardFieldKey[];
  backFields: IdCardFieldKey[];
  qrForeground: string;
  qrBackground: string;
};

export const ID_CARD_FIELD_LABELS: Record<IdCardFieldKey, string> = {
  fullName: 'Full name',
  roleTitle: 'Role / designation',
  cardNumber: 'ID number',
  department: 'Department / section',
  campus: 'Campus',
  className: 'Class',
  academicYear: 'Academic year',
  fatherName: 'Father name',
  phone: 'Phone',
  email: 'Email',
  address: 'Address',
  emergencyContact: 'Emergency contact',
  joinDate: 'Joining / enrollment date',
  employmentType: 'Employment / enrollment type',
  issueDate: 'Issue date',
  expiryDate: 'Expiry date',
  organization: 'Organization',
  status: 'Status',
};
