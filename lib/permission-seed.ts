import type { SupabaseClient } from '@supabase/supabase-js';
import { GUARD_NAME } from '@/lib/rbac';
import {
  DEFAULT_PERMISSION_ACTIONS,
  FULL_ACCESS_ROLE_SLUGS,
  allDefaultPermissionNames,
  buildPermissionName,
  isModulePermissionName,
} from '@/lib/permission-modules';

import {
  allPortalPermissionNames,
  portalModulesForRoleSlug,
} from '@/lib/portal-permissions';
import { isBranchAssignPermission, isBranchAssignRole } from '@/lib/branch-assign';

const ORG_ADMIN_ROLE_SLUGS = new Set([
  'admin',
  'business_admin',
  'branch_admin',
  'branch_manager',
]);

/**
 * Ensure every default module CRUD permission exists (dashboard + portals),
 * grant ALL permissions to CEO + Super Admin, and grant each role its
 * default portal module set (so students/teachers are not locked out).
 */
export async function seedDefaultPermissionsAndGrantFullAccess(
  admin: SupabaseClient
) {
  const names = [
    ...new Set(
      [...allDefaultPermissionNames(), ...allPortalPermissionNames()].filter(
        isModulePermissionName
      )
    ),
  ];

  const { data: existingRows, error: existingError } = await admin
    .from('permissions')
    .select('id, name')
    .eq('guard_name', GUARD_NAME);
  if (existingError) throw new Error(existingError.message);

  const existingByName = new Map(
    (existingRows ?? []).map((row) => [String(row.name), String(row.id)])
  );

  const toInsert = names
    .filter((name) => !existingByName.has(name))
    .map((name) => ({ name, guard_name: GUARD_NAME }));

  let created: { id: string; name: string }[] = [];
  if (toInsert.length) {
    const chunk = 100;
    for (let i = 0; i < toInsert.length; i += chunk) {
      const slice = toInsert.slice(i, i + chunk);
      const { data, error } = await admin.from('permissions').insert(slice).select('id, name');
      if (error) throw new Error(error.message);
      const rows = (data ?? []).map((row) => ({
        id: String(row.id),
        name: String(row.name),
      }));
      created.push(...rows);
      for (const row of rows) existingByName.set(row.name, row.id);
    }
  }

  const { data: allPerms, error: allError } = await admin
    .from('permissions')
    .select('id, name')
    .eq('guard_name', GUARD_NAME)
    .is('deleted_at', null);
  if (allError && !/deleted_at/i.test(allError.message)) {
    throw new Error(allError.message);
  }

  let permissionRows = (allPerms ?? []).map((row) => ({
    id: String(row.id),
    name: String(row.name),
  }));
  if (allError && /deleted_at/i.test(allError.message)) {
    const retry = await admin.from('permissions').select('id, name').eq('guard_name', GUARD_NAME);
    if (retry.error) throw new Error(retry.error.message);
    permissionRows = (retry.data ?? []).map((row) => ({
      id: String(row.id),
      name: String(row.name),
    }));
  }

  const permissionIds = permissionRows.map((row) => row.id);
  const idByName = new Map(permissionRows.map((row) => [row.name, row.id]));

  const { data: roles, error: rolesError } = await admin
    .from('roles')
    .select('id, slug')
    .eq('guard_name', GUARD_NAME);
  if (rolesError) throw new Error(rolesError.message);

  let linked = 0;
  const rolePortalGrants: Record<string, number> = {};

  for (const role of roles ?? []) {
    const slug = String(role.slug);
    const roleId = String(role.id);
    const isFull = (FULL_ACCESS_ROLE_SLUGS as readonly string[]).includes(slug);

    let idsForRole: string[];
    if (isFull) {
      idsForRole = permissionIds;
    } else if (ORG_ADMIN_ROLE_SLUGS.has(slug)) {
      const dashboardNames = allDefaultPermissionNames().filter((name) => {
        if (name === 'roles.create') return false;
        if (name.startsWith('user_manual.') || name.startsWith('system_docs.')) return false;
        if (isBranchAssignPermission(name) && !isBranchAssignRole(slug)) return false;
        return true;
      });
      const portalNames = portalModulesForRoleSlug(slug).flatMap((mod) =>
        DEFAULT_PERMISSION_ACTIONS.map((action) => buildPermissionName(mod, action))
      );
      idsForRole = [
        ...new Set(
          [...dashboardNames, ...portalNames]
            .map((n) => idByName.get(n))
            .filter(Boolean) as string[]
        ),
      ];
    } else {
      const modules = portalModulesForRoleSlug(slug);
      const namesForRole = modules.flatMap((mod) =>
        DEFAULT_PERMISSION_ACTIONS.map((action) => buildPermissionName(mod, action))
      );
      const staffAssistant =
        slug !== 'student' && slug !== 'guardian' && slug !== 'parent'
          ? ['ai_assistant.view']
          : [];
      idsForRole = [
        ...new Set(
          [...namesForRole, ...staffAssistant]
            .map((n) => idByName.get(n))
            .filter(Boolean) as string[]
        ),
      ];
    }

    if (!idsForRole.length) continue;

    const chunk = 200;
    for (let i = 0; i < idsForRole.length; i += chunk) {
      const slice = idsForRole.slice(i, i + chunk).map((permission_id) => ({
        role_id: roleId,
        permission_id,
      }));
      const { error } = await admin.from('role_has_permissions').upsert(slice, {
        onConflict: 'role_id,permission_id',
        ignoreDuplicates: true,
      });
      if (error) throw new Error(error.message);
      linked += slice.length;
    }
    rolePortalGrants[slug] = idsForRole.length;
  }

  return {
    modules: names.length / 4,
    createdCount: created.length,
    created,
    skippedCount: names.length - created.length,
    fullAccessRoles: [...FULL_ACCESS_ROLE_SLUGS],
    permissionsGranted: permissionIds.length,
    rolePermissionLinksTouched: linked,
    rolePortalGrants,
  };
}

/** After creating permission rows, grant them to CEO + Super Admin. */
export async function grantPermissionsToFullAccessRoles(
  admin: SupabaseClient,
  permissionIds: string[]
) {
  const ids = [...new Set(permissionIds.map(String).filter(Boolean))];
  if (!ids.length) return { linked: 0 };

  const { data: roles, error: rolesError } = await admin
    .from('roles')
    .select('id, slug')
    .eq('guard_name', GUARD_NAME)
    .in('slug', [...FULL_ACCESS_ROLE_SLUGS]);
  if (rolesError) throw new Error(rolesError.message);

  let linked = 0;
  for (const role of roles ?? []) {
    const rows = ids.map((permission_id) => ({
      role_id: String(role.id),
      permission_id,
    }));
    const { error } = await admin.from('role_has_permissions').upsert(rows, {
      onConflict: 'role_id,permission_id',
      ignoreDuplicates: true,
    });
    if (error) throw new Error(error.message);
    linked += rows.length;
  }
  return { linked };
}
