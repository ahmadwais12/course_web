'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { usePermissions } from '@/context/PermissionsContext';
import { isPlatformRole } from '@/lib/platform-access';
import {
  crudPermissionsForModule,
  moduleForPath,
  type CrudAction,
} from '@/lib/route-permissions';

function storedRole() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem('emis_user');
    if (!raw) return window.localStorage.getItem('emis_role');
    const parsed = JSON.parse(raw) as { role?: string | null };
    return parsed.role || window.localStorage.getItem('emis_role');
  } catch {
    return window.localStorage.getItem('emis_role');
  }
}

/**
 * CRUD abilities for a module (or the current route's module).
 * While abilities are loading, actions stay allowed so the shell does not flash empty.
 * CEO / Super Admin always pass. After load, missing grants are denied.
 */
export function useModulePermissions(moduleOrNull?: string | null) {
  const pathname = usePathname() || '/';
  const { can, loading, abilities } = usePermissions();
  const moduleKey = moduleOrNull ?? moduleForPath(pathname);

  return useMemo(() => {
    const perms = moduleKey ? crudPermissionsForModule(moduleKey) : null;
    const platform = isPlatformRole(storedRole());
    const allowWhileLoading = loading;
    const check = (action: CrudAction) => {
      if (!perms) return true;
      if (platform) return true;
      if (allowWhileLoading) return true;
      if (!loading && abilities.length === 0) return false;
      return can(perms[action]);
    };
    return {
      module: moduleKey,
      loading,
      permissions: perms,
      canView: check('view'),
      canCreate: check('create'),
      canEdit: check('edit'),
      canDelete: check('delete'),
      can: check,
    };
  }, [moduleKey, can, loading, abilities]);
}
