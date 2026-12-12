import { FULL_ACCESS_ROLE_SLUGS } from '@/lib/permission-modules';

const PLATFORM = new Set(FULL_ACCESS_ROLE_SLUGS as readonly string[]);

/** CEO / Super Admin — always allowed past module permission UI gates. */
export function isPlatformRole(role: string | null | undefined) {
  if (!role) return false;
  const key = String(role).trim().toLowerCase().replace(/[\s-]+/g, '_');
  return PLATFORM.has(key) || key === 'superadmin';
}
