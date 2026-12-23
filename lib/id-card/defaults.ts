import {
  ID_CARD_FONT_IDS,
  ID_CARD_LAYOUT_IDS,
  ID_CARD_PORTRAIT_LAYOUT_IDS,
  ID_CARD_PRESET_IDS,
  type IdCardCategory,
  type IdCardFieldKey,
  type IdCardFontId,
  type IdCardLayout,
  type IdCardPreset,
  type IdCardTemplate,
} from '@/lib/id-card/types';

export const CR80 = { widthMm: 85.6, heightMm: 53.98 } as const;
export const CR80_PORTRAIT = { widthMm: 53.98, heightMm: 85.6 } as const;
export const TALL_CARD = { widthMm: 54, heightMm: 96 } as const;
export const PILLAR_CARD = { widthMm: 48, heightMm: 102 } as const;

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

export const ID_CARD_FONT_STACKS: Record<IdCardFontId, string> = {
  inter: 'Inter, "Noto Naskh Arabic", "Segoe UI", sans-serif',
  segoe: '"Segoe UI", Tahoma, sans-serif',
  arial: 'Arial, Helvetica, sans-serif',
  georgia: 'Georgia, "Times New Roman", serif',
  times: '"Times New Roman", Times, serif',
  naskh: '"Noto Naskh Arabic", "Segoe UI", serif',
  courier: '"Courier New", Courier, monospace',
};

export const ID_CARD_FONT_OPTIONS = [
  { value: 'inter', label: 'Inter' },
  { value: 'segoe', label: 'Segoe UI' },
  { value: 'arial', label: 'Arial' },
  { value: 'georgia', label: 'Georgia' },
  { value: 'times', label: 'Times New Roman' },
  { value: 'naskh', label: 'Noto Naskh Arabic' },
  { value: 'courier', label: 'Courier New' },
];

export const ID_CARD_WEIGHT_OPTIONS = [
  { value: '400', label: 'Regular' },
  { value: '500', label: 'Medium' },
  { value: '600', label: 'Semibold' },
  { value: '700', label: 'Bold' },
  { value: '800', label: 'Extra bold' },
];

export const DEFAULT_ID_CARD_TYPE = {
  fontFamily: 'inter' as IdCardFontId,
  nameFontMm: 3.1,
  bodyFontMm: 2.35,
  headerFontMm: 3.1,
  metaFontMm: 2,
  labelFontMm: 2,
  categoryFontMm: 2.4,
  statusFontMm: 2.1,
  iconSizeMm: 3,
  nameFontWeight: 800,
  bodyFontWeight: 600,
  showIcons: true,
  statusTextColor: '#FFFFFF',
  footerTextColor: '#FFFFFF',
};

type PresetSeed = {
  id: IdCardPreset;
  label: string;
  primary: string;
  navy: string;
  background: string;
  text: string;
  accent: string;
};

const PRESET_SEEDS: PresetSeed[] = [
  { id: 'professional-blue', label: 'Professional Blue', primary: '#1769D2', navy: '#102B50', background: '#F3F7FC', text: '#172B4D', accent: '#1B8A4A' },
  { id: 'minimal-white', label: 'Minimal White', primary: '#1F2937', navy: '#111827', background: '#FFFFFF', text: '#111827', accent: '#047857' },
  { id: 'premium-dark', label: 'Premium Dark', primary: '#3B82F6', navy: '#0B1220', background: '#111827', text: '#F8FAFC', accent: '#34D399' },
  { id: 'emerald-campus', label: 'Emerald Campus', primary: '#059669', navy: '#064E3B', background: '#ECFDF5', text: '#064E3B', accent: '#047857' },
  { id: 'royal-navy', label: 'Royal Navy', primary: '#1D4ED8', navy: '#0F172A', background: '#EFF6FF', text: '#0F172A', accent: '#2563EB' },
  { id: 'crimson-institute', label: 'Crimson Institute', primary: '#DC2626', navy: '#7F1D1D', background: '#FEF2F2', text: '#7F1D1D', accent: '#B91C1C' },
  { id: 'gold-crest', label: 'Gold Crest', primary: '#D97706', navy: '#78350F', background: '#FFFBEB', text: '#78350F', accent: '#B45309' },
  { id: 'teal-horizon', label: 'Teal Horizon', primary: '#0D9488', navy: '#134E4A', background: '#F0FDFA', text: '#134E4A', accent: '#0F766E' },
  { id: 'violet-academy', label: 'Violet Academy', primary: '#7C3AED', navy: '#4C1D95', background: '#F5F3FF', text: '#4C1D95', accent: '#6D28D9' },
  { id: 'slate-modern', label: 'Slate Modern', primary: '#475569', navy: '#1E293B', background: '#F8FAFC', text: '#1E293B', accent: '#334155' },
  { id: 'coral-warm', label: 'Coral Warm', primary: '#F97316', navy: '#9A3412', background: '#FFF7ED', text: '#9A3412', accent: '#EA580C' },
  { id: 'forest-green', label: 'Forest Green', primary: '#15803D', navy: '#14532D', background: '#F0FDF4', text: '#14532D', accent: '#166534' },
  { id: 'ocean-cyan', label: 'Ocean Cyan', primary: '#0891B2', navy: '#164E63', background: '#ECFEFF', text: '#164E63', accent: '#0E7490' },
  { id: 'midnight-indigo', label: 'Midnight Indigo', primary: '#818CF8', navy: '#1E1B4B', background: '#1E1B4B', text: '#EEF2FF', accent: '#A5B4FC' },
  { id: 'sandstone', label: 'Sandstone', primary: '#A16207', navy: '#713F12', background: '#FEFCE8', text: '#713F12', accent: '#CA8A04' },
  { id: 'rose-quartz', label: 'Rose Quartz', primary: '#E11D48', navy: '#881337', background: '#FFF1F2', text: '#881337', accent: '#BE123C' },
  { id: 'graphite', label: 'Graphite', primary: '#94A3B8', navy: '#0F172A', background: '#0F172A', text: '#F8FAFC', accent: '#38BDF8' },
  { id: 'amber-scholar', label: 'Amber Scholar', primary: '#F59E0B', navy: '#92400E', background: '#FFFBEB', text: '#78350F', accent: '#D97706' },
  { id: 'ice-blue', label: 'Ice Blue', primary: '#38BDF8', navy: '#0C4A6E', background: '#F0F9FF', text: '#0C4A6E', accent: '#0284C7' },
  { id: 'burgundy', label: 'Burgundy', primary: '#9F1239', navy: '#4C0519', background: '#FFF1F2', text: '#4C0519', accent: '#BE123C' },
  { id: 'olive-classic', label: 'Olive Classic', primary: '#65A30D', navy: '#365314', background: '#F7FEE7', text: '#365314', accent: '#4D7C0F' },
  { id: 'copper-line', label: 'Copper Line', primary: '#C2410C', navy: '#7C2D12', background: '#FFF7ED', text: '#7C2D12', accent: '#EA580C' },
  { id: 'skyline', label: 'Skyline', primary: '#2563EB', navy: '#1E3A8A', background: '#EFF6FF', text: '#1E3A8A', accent: '#1D4ED8' },
  { id: 'charcoal-gold', label: 'Charcoal Gold', primary: '#FBBF24', navy: '#171717', background: '#171717', text: '#FAFAFA', accent: '#F59E0B' },
  { id: 'mint-fresh', label: 'Mint Fresh', primary: '#10B981', navy: '#065F46', background: '#ECFDF5', text: '#065F46', accent: '#059669' },
  { id: 'plum-night', label: 'Plum Night', primary: '#C084FC', navy: '#3B0764', background: '#2E1065', text: '#FAF5FF', accent: '#E879F9' },
  { id: 'steel-blue', label: 'Steel Blue', primary: '#3B82F6', navy: '#1E3A8A', background: '#F8FAFC', text: '#1E293B', accent: '#2563EB' },
  { id: 'cherry', label: 'Cherry', primary: '#EF4444', navy: '#7F1D1D', background: '#FEF2F2', text: '#7F1D1D', accent: '#DC2626' },
  { id: 'deep-teal', label: 'Deep Teal', primary: '#2DD4BF', navy: '#042F2E', background: '#042F2E', text: '#F0FDFA', accent: '#5EEAD4' },
  { id: 'ivory-navy', label: 'Ivory Navy', primary: '#1E3A8A', navy: '#172554', background: '#FFFBEB', text: '#172554', accent: '#1D4ED8' },
  { id: 'sunset', label: 'Sunset', primary: '#FB7185', navy: '#9F1239', background: '#FFF1F2', text: '#9F1239', accent: '#F43F5E' },
  { id: 'arctic', label: 'Arctic', primary: '#67E8F9', navy: '#155E75', background: '#ECFEFF', text: '#155E75', accent: '#06B6D4' },
  { id: 'maroon-classic', label: 'Maroon Classic', primary: '#BE123C', navy: '#4C0519', background: '#FFF1F2', text: '#4C0519', accent: '#9F1239' },
  { id: 'lime-edge', label: 'Lime Edge', primary: '#84CC16', navy: '#3F6212', background: '#F7FEE7', text: '#3F6212', accent: '#65A30D' },
];

function makeTemplate(seed: PresetSeed): IdCardTemplate {
  return {
    preset: seed.id,
    layout: 'classic',
    widthMm: CR80.widthMm,
    heightMm: CR80.heightMm,
    primary: seed.primary,
    navy: seed.navy,
    background: seed.background,
    text: seed.text,
    accent: seed.accent,
    nameColor: seed.text,
    headerColor: seed.navy,
    labelColor: seed.text,
    iconColor: seed.primary,
    categoryColor: seed.primary,
    statusTextColor: DEFAULT_ID_CARD_TYPE.statusTextColor,
    footerTextColor: DEFAULT_ID_CARD_TYPE.footerTextColor,
    photoBorderColor: seed.primary,
    fontFamily: DEFAULT_ID_CARD_TYPE.fontFamily,
    nameFontMm: DEFAULT_ID_CARD_TYPE.nameFontMm,
    bodyFontMm: DEFAULT_ID_CARD_TYPE.bodyFontMm,
    headerFontMm: DEFAULT_ID_CARD_TYPE.headerFontMm,
    metaFontMm: DEFAULT_ID_CARD_TYPE.metaFontMm,
    labelFontMm: DEFAULT_ID_CARD_TYPE.labelFontMm,
    categoryFontMm: DEFAULT_ID_CARD_TYPE.categoryFontMm,
    statusFontMm: DEFAULT_ID_CARD_TYPE.statusFontMm,
    iconSizeMm: DEFAULT_ID_CARD_TYPE.iconSizeMm,
    nameFontWeight: DEFAULT_ID_CARD_TYPE.nameFontWeight,
    bodyFontWeight: DEFAULT_ID_CARD_TYPE.bodyFontWeight,
    showPhoto: true,
    showQr: true,
    showStatus: true,
    showIcons: DEFAULT_ID_CARD_TYPE.showIcons,
    frontFields: [...DEFAULT_FRONT_FIELDS],
    backFields: [...DEFAULT_BACK_FIELDS],
    qrForeground: seed.navy,
    qrBackground: '#FFFFFF',
  };
}

export const ID_CARD_PRESET_CATALOG = PRESET_SEEDS.map((seed) => ({
  id: seed.id,
  label: seed.label,
  template: makeTemplate(seed),
}));

export const PRESET_TEMPLATES = Object.fromEntries(
  ID_CARD_PRESET_CATALOG.map((item) => [item.id, item.template])
) as Record<IdCardPreset, IdCardTemplate>;

export const ID_CARD_PRESET_OPTIONS = ID_CARD_PRESET_CATALOG.map((item) => ({
  value: item.id,
  label: item.label,
}));

export const ID_CARD_LAYOUT_CATALOG: { id: IdCardLayout; label: string; orientation: 'landscape' | 'portrait' }[] = [
  { id: 'classic', label: 'Classic Curve', orientation: 'landscape' },
  { id: 'banner', label: 'Top Banner', orientation: 'landscape' },
  { id: 'split', label: 'Split Panel', orientation: 'landscape' },
  { id: 'centered', label: 'Centered Portrait', orientation: 'landscape' },
  { id: 'stripe', label: 'Side Stripe', orientation: 'landscape' },
  { id: 'footer', label: 'Footer Band', orientation: 'landscape' },
  { id: 'diagonal', label: 'Diagonal Cut', orientation: 'landscape' },
  { id: 'compact', label: 'Compact Row', orientation: 'landscape' },
  { id: 'badge', label: 'Circle Badge', orientation: 'landscape' },
  { id: 'frame', label: 'Inset Frame', orientation: 'landscape' },
  { id: 'p-classic', label: 'Classic Portrait', orientation: 'portrait' },
  { id: 'p-banner', label: 'Portrait Banner', orientation: 'portrait' },
  { id: 'p-split', label: 'Portrait Split', orientation: 'portrait' },
  { id: 'p-centered', label: 'Portrait Centered', orientation: 'portrait' },
  { id: 'p-badge', label: 'Portrait Badge', orientation: 'portrait' },
  { id: 'p-footer', label: 'Portrait Footer', orientation: 'portrait' },
  { id: 'p-frame', label: 'Portrait Frame', orientation: 'portrait' },
  { id: 'p-stripe', label: 'Portrait Stripe', orientation: 'portrait' },
  { id: 'tall', label: 'Tall Card', orientation: 'portrait' },
  { id: 'pillar', label: 'Pillar Card', orientation: 'portrait' },
];

export const ID_CARD_LANDSCAPE_LAYOUTS = ID_CARD_LAYOUT_CATALOG.filter((item) => item.orientation === 'landscape');
export const ID_CARD_PORTRAIT_LAYOUTS = ID_CARD_LAYOUT_CATALOG.filter((item) => item.orientation === 'portrait');

export const ID_CARD_LAYOUT_OPTIONS = ID_CARD_LAYOUT_CATALOG.map((item) => ({
  value: item.id,
  label: `${item.orientation === 'portrait' ? 'Portrait' : 'Landscape'} · ${item.label}`,
}));

export function isPortraitLayout(layout: IdCardLayout | string | undefined) {
  return typeof layout === 'string' && (ID_CARD_PORTRAIT_LAYOUT_IDS as readonly string[]).includes(layout);
}

export function cardSizeForLayout(layout: IdCardLayout | string | undefined) {
  if (layout === 'tall') return TALL_CARD;
  if (layout === 'pillar') return PILLAR_CARD;
  if (isPortraitLayout(layout)) return CR80_PORTRAIT;
  return CR80;
}

export function applyCardLayout(current: IdCardTemplate, layout: IdCardLayout): IdCardTemplate {
  const size = cardSizeForLayout(layout);
  return { ...current, layout, widthMm: size.widthMm, heightMm: size.heightMm };
}

export function cardSizeLabel(template: Pick<IdCardTemplate, 'layout' | 'widthMm' | 'heightMm'>) {
  const kind = template.layout === 'pillar' ? 'Pillar' : template.layout === 'tall' ? 'Tall' : isPortraitLayout(template.layout) ? 'Portrait' : 'CR80';
  return `${kind} · ${template.widthMm.toFixed(2)} × ${template.heightMm.toFixed(2)} mm`;
}

export function cardPreviewScale(
  template: Pick<IdCardTemplate, 'widthMm' | 'heightMm'>,
  mode: 'live' | 'directory' | 'gallery' | 'picker' = 'live'
) {
  if (mode === 'live') return 1.55;
  if (mode === 'directory') return 1.7;
  const maxH = mode === 'picker' ? 38 : 28;
  const maxW = mode === 'picker' ? 52 : 36;
  const cap = mode === 'picker' ? 0.44 : 0.32;
  return Math.min(maxW / template.widthMm, maxH / template.heightMm, cap);
}

export function applyColorPreset(current: IdCardTemplate, preset: IdCardPreset): IdCardTemplate {
  const next = PRESET_TEMPLATES[preset];
  return {
    ...current,
    preset,
    primary: next.primary,
    navy: next.navy,
    background: next.background,
    text: next.text,
    accent: next.accent,
    nameColor: next.nameColor,
    headerColor: next.headerColor,
    labelColor: next.labelColor,
    iconColor: next.iconColor,
    categoryColor: next.categoryColor,
    photoBorderColor: next.photoBorderColor,
    qrForeground: next.qrForeground,
    qrBackground: next.qrBackground,
  };
}

export function isIdCardFont(value: unknown): value is IdCardFontId {
  return typeof value === 'string' && (ID_CARD_FONT_IDS as readonly string[]).includes(value);
}

export function cardFontStack(template: Pick<IdCardTemplate, 'fontFamily'>) {
  return ID_CARD_FONT_STACKS[isIdCardFont(template.fontFamily) ? template.fontFamily : 'inter'];
}

export function cardStyleVars(template: IdCardTemplate): Record<string, string> {
  return {
    '--id-text': template.text,
    '--id-name-color': template.nameColor,
    '--id-header-color': template.headerColor,
    '--id-label-color': template.labelColor,
    '--id-icon-color': template.iconColor,
    '--id-category-color': template.categoryColor,
    '--id-status-text': template.statusTextColor,
    '--id-footer-text': template.footerTextColor,
    '--id-name-size': `${template.nameFontMm}mm`,
    '--id-body-size': `${template.bodyFontMm}mm`,
    '--id-header-size': `${template.headerFontMm}mm`,
    '--id-meta-size': `${template.metaFontMm}mm`,
    '--id-label-size': `${template.labelFontMm}mm`,
    '--id-category-size': `${template.categoryFontMm}mm`,
    '--id-status-size': `${template.statusFontMm}mm`,
    '--id-icon-size': `${template.iconSizeMm}mm`,
    '--id-name-weight': String(template.nameFontWeight),
    '--id-body-weight': String(template.bodyFontWeight),
  };
}

export function isIdCardPreset(value: unknown): value is IdCardPreset {
  return typeof value === 'string' && (ID_CARD_PRESET_IDS as readonly string[]).includes(value);
}

export function isIdCardLayout(value: unknown): value is IdCardLayout {
  return typeof value === 'string' && (ID_CARD_LAYOUT_IDS as readonly string[]).includes(value);
}

export function isDarkTemplate(template: Pick<IdCardTemplate, 'background'>) {
  return hexLuminance(template.background) < 0.35;
}

function hexLuminance(hexColor: string) {
  const raw = hexColor.replace('#', '');
  if (raw.length !== 6) return 1;
  const r = parseInt(raw.slice(0, 2), 16) / 255;
  const g = parseInt(raw.slice(2, 4), 16) / 255;
  const b = parseInt(raw.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const DEFAULT_ID_CARD_TEMPLATE: IdCardTemplate = PRESET_TEMPLATES['professional-blue'];

export function categoryLabel(category: IdCardCategory): string {
  if (category === 'student') return 'STUDENT ID';
  if (category === 'teacher') return 'TEACHER ID';
  if (category === 'employee') return 'EMPLOYEE ID';
  if (category === 'guardian') return 'GUARDIAN ID';
  return 'USER ID';
}

export function clampTemplate(input: Partial<IdCardTemplate> | null | undefined): IdCardTemplate {
  const preset = isIdCardPreset(input?.preset) ? input.preset : 'professional-blue';
  const base = PRESET_TEMPLATES[preset];
  const front = Array.isArray(input?.frontFields) ? input!.frontFields.filter(isFieldKey) : base.frontFields;
  const back = Array.isArray(input?.backFields) ? input!.backFields.filter(isFieldKey) : base.backFields;
  return {
    ...base,
    ...input,
    preset,
    layout: isIdCardLayout(input?.layout) ? input.layout : base.layout,
    widthMm: cardSizeForLayout(isIdCardLayout(input?.layout) ? input.layout : base.layout).widthMm,
    heightMm: cardSizeForLayout(isIdCardLayout(input?.layout) ? input.layout : base.layout).heightMm,
    primary: hex(input?.primary, base.primary),
    navy: hex(input?.navy, base.navy),
    background: hex(input?.background, base.background),
    text: hex(input?.text, base.text),
    accent: hex(input?.accent, base.accent),
    nameColor: hex(input?.nameColor, input?.text ? hex(input.text, base.nameColor) : base.nameColor),
    headerColor: hex(input?.headerColor, base.headerColor),
    labelColor: hex(input?.labelColor, input?.text ? hex(input.text, base.labelColor) : base.labelColor),
    iconColor: hex(input?.iconColor, base.iconColor),
    categoryColor: hex(input?.categoryColor, base.categoryColor),
    statusTextColor: hex(input?.statusTextColor, base.statusTextColor),
    footerTextColor: hex(input?.footerTextColor, base.footerTextColor),
    photoBorderColor: hex(input?.photoBorderColor, base.photoBorderColor),
    fontFamily: isIdCardFont(input?.fontFamily) ? input.fontFamily : base.fontFamily,
    nameFontMm: mmSize(input?.nameFontMm, base.nameFontMm, 1.8, 5.2),
    bodyFontMm: mmSize(input?.bodyFontMm, base.bodyFontMm, 1.4, 4.2),
    headerFontMm: mmSize(input?.headerFontMm, base.headerFontMm, 1.8, 5),
    metaFontMm: mmSize(input?.metaFontMm, base.metaFontMm, 1.2, 3.4),
    labelFontMm: mmSize(input?.labelFontMm, base.labelFontMm, 1.2, 3.4),
    categoryFontMm: mmSize(input?.categoryFontMm, base.categoryFontMm, 1.4, 3.8),
    statusFontMm: mmSize(input?.statusFontMm, base.statusFontMm, 1.4, 3.4),
    iconSizeMm: mmSize(input?.iconSizeMm, base.iconSizeMm, 1.8, 5.5),
    nameFontWeight: fontWeight(input?.nameFontWeight, base.nameFontWeight),
    bodyFontWeight: fontWeight(input?.bodyFontWeight, base.bodyFontWeight),
    showPhoto: input?.showPhoto !== false,
    showQr: input?.showQr !== false,
    showStatus: input?.showStatus !== false,
    showIcons: input?.showIcons !== false,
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

export function isHexColor(value: unknown): value is string {
  return /^#([0-9a-fA-F]{6})$/.test(String(value ?? '').trim());
}

function mmSize(value: unknown, fallback: number, min: number, max: number) {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num * 10) / 10));
}

function fontWeight(value: unknown, fallback: number) {
  const num = typeof value === 'number' ? value : Number(value);
  return [400, 500, 600, 700, 800].includes(num) ? num : fallback;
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
