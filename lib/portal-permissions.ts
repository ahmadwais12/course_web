/**
 * Portal page permissions — Karwann-style `{module}.{action}`.
 * Module keys: `portal_{portal}` or `portal_{portal}_{segment}`.
 * Example: `/student/attendance` → `portal_student_attendance.view`
 */

import { PORTALS, PORTAL_IDS, type PortalId } from '@/lib/portals';
import {
  DEFAULT_PERMISSION_ACTIONS,
  buildPermissionName,
  type PermissionModuleDef,
} from '@/lib/permission-modules';

const PORTAL_ROOTS = new Set(['student', 'guardian', 'teacher', 'employee', 'leave']);

/** Path → module: `/teacher/grades` → `portal_teacher_grades`. */
export function portalModuleFromPath(pathname: string): string | null {
  const path = (pathname || '/').split('?')[0].replace(/\/$/, '') || '/';
  const parts = path.split('/').filter(Boolean);
  if (!parts.length || !PORTAL_ROOTS.has(parts[0])) return null;

  const portal = parts[0];
  if (parts.length === 1) return `portal_${portal}`;
  // Assistant is part of the portal home, so existing student/guardian grants cover it.
  if (parts[1] === 'assistant') return `portal_${portal}`;

  const rest = parts
    .slice(1)
    .join('_')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return rest ? `portal_${portal}_${rest}` : `portal_${portal}`;
}

export function portalModuleLabel(moduleKey: string): string {
  const raw = moduleKey.replace(/^portal_/, '').replace(/_/g, ' ');
  return `Portal - ${raw.replace(/\b\w/g, (c) => c.toUpperCase())}`;
}

/** Unique portal modules derived from PORTALS nav (plus base portal home). */
export function allPortalPermissionModules(): PermissionModuleDef[] {
  const seen = new Set<string>();
  const out: PermissionModuleDef[] = [];

  const add = (module: string) => {
    if (!module || seen.has(module)) return;
    seen.add(module);
    out.push({ value: module, label: portalModuleLabel(module) });
  };

  for (const id of PORTAL_IDS) {
    add(`portal_${id}`);
    for (const section of PORTALS[id].nav) {
      for (const item of section.items) {
        if (item.shared) continue; // messaging / notifications use dashboard modules
        const mod = portalModuleFromPath(item.href);
        if (mod) add(mod);
      }
    }
  }

  return out;
}

export function allPortalPermissionNames() {
  const names: string[] = [];
  for (const mod of allPortalPermissionModules()) {
    for (const action of DEFAULT_PERMISSION_ACTIONS) {
      names.push(buildPermissionName(mod.value, action));
    }
  }
  return names;
}

/**
 * Default portal modules each role should receive (full CRUD).
 * CEO / Super Admin still get every permission via FULL_ACCESS_ROLE_SLUGS.
 */
export function portalModulesForRoleSlug(slug: string): string[] {
  const modules = allPortalPermissionModules().map((m) => m.value);
  const pick = (...prefixes: string[]) =>
    modules.filter((m) => prefixes.some((p) => m === p || m.startsWith(`${p}_`) || m === p));

  // CEO / Super Admin get every permission via seed FULL_ACCESS_ROLE_SLUGS;
  // still list guardian (and all portals) here so role audits / partial grants
  // never omit the Guardian portal module.
  if (slug === 'ceo' || slug === 'super_admin' || slug === 'superadmin') {
    return modules;
  }
  if (slug === 'student') {
    return pick('portal_student', 'portal_leave');
  }
  if (slug === 'guardian' || slug === 'parent') {
    return pick('portal_guardian');
  }
  if (slug === 'teacher') {
    return pick('portal_teacher', 'portal_employee', 'portal_leave');
  }
  // Staff / managers / finance / etc.
  if (
    [
      'admin',
      'business_admin',
      'branch_admin',
      'branch_manager',
      'staff',
      'academic_support',
      'accountant',
      'cashier',
      'librarian',
      'receptionist',
      'hr_manager',
      'inventory_manager',
      'it_support',
      'maintenance',
      'event_manager',
      'complaint_manager',
    ].includes(slug)
  ) {
    return pick('portal_employee', 'portal_leave');
  }
  return [];
}

export function isPortalPath(pathname: string) {
  const root = (pathname || '/').split('/').filter(Boolean)[0];
  return Boolean(root && PORTAL_ROOTS.has(root));
}

export type { PortalId };
