/** Shared guardian relationship model (safe to import from client pages). */

export const RELATIONSHIP_TYPES = [
  { value: 'father', label: 'Father' },
  { value: 'mother', label: 'Mother' },
  { value: 'brother', label: 'Brother' },
  { value: 'sister', label: 'Sister' },
  { value: 'uncle', label: 'Uncle' },
  { value: 'aunt', label: 'Aunt' },
  { value: 'grandfather', label: 'Grandfather' },
  { value: 'grandmother', label: 'Grandmother' },
  { value: 'legal_guardian', label: 'Legal Guardian' },
  { value: 'guardian', label: 'Guardian' },
  { value: 'other', label: 'Other' },
] as const;

export type RelationshipSlug = (typeof RELATIONSHIP_TYPES)[number]['value'];

const RELATIONSHIP_SET = new Set<string>(RELATIONSHIP_TYPES.map((item) => item.value));

export function normalizeRelationship(value: unknown): RelationshipSlug {
  const slug = String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  if (slug === 'parent' || slug === 'legalguardian') return 'legal_guardian';
  return RELATIONSHIP_SET.has(slug) ? (slug as RelationshipSlug) : 'guardian';
}

export function relationshipLabel(value: string | null | undefined) {
  if (!value) return '—';
  return RELATIONSHIP_TYPES.find((item) => item.value === value)?.label ?? value.replaceAll('_', ' ');
}

export type GuardianPermissions = {
  receivesNotifications: boolean;
  canViewAcademicRecords: boolean;
  canViewFinancialRecords: boolean;
  canPayFees: boolean;
  canContactInstitute: boolean;
  emergencyContact: boolean;
};

export const DEFAULT_GUARDIAN_PERMISSIONS: GuardianPermissions = {
  receivesNotifications: true,
  canViewAcademicRecords: true,
  canViewFinancialRecords: true,
  canPayFees: false,
  canContactInstitute: true,
  emergencyContact: false,
};

export const GUARDIAN_PERMISSION_OPTIONS = [
  { key: 'receivesNotifications', label: 'Receives notifications' },
  { key: 'canViewAcademicRecords', label: 'Can view academic records' },
  { key: 'canViewFinancialRecords', label: 'Can view financial records' },
  { key: 'canPayFees', label: 'Can pay fees' },
  { key: 'canContactInstitute', label: 'Can contact institute' },
  { key: 'emergencyContact', label: 'Emergency contact' },
] as const;

export function permissionsFromRow(row: Record<string, unknown>): GuardianPermissions {
  return {
    receivesNotifications: row.receives_notifications !== false,
    canViewAcademicRecords: row.can_view_academic_records !== false,
    canViewFinancialRecords: row.can_view_financial_records !== false,
    canPayFees: row.can_pay_fees === true,
    canContactInstitute: row.can_contact_institute !== false,
    emergencyContact: row.emergency_contact === true,
  };
}
