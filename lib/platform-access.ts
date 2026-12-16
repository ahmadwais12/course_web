import { FULL_ACCESS_ROLE_SLUGS } from '@/lib/permission-modules';

const PLATFORM = new Set(FULL_ACCESS_ROLE_SLUGS as readonly string[]);

/** Normalize role labels/slugs for platform checks (CEO, Super Admin, etc.). */
export function normalizePlatformRoleKey(role: string | null | undefined) {
  if (!role) return '';
  return String(role)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
    .replace(/^superadmin$/, 'super_admin');
}

/** CEO / Super Admin — always allowed past module permission UI gates. */
export function isPlatformRole(role: string | null | undefined) {
  const key = normalizePlatformRoleKey(role);
  return Boolean(key) && (PLATFORM.has(key) || key === 'superadmin');
}
