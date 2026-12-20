'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { usePermissions } from '@/context/PermissionsContext';
import {
  crudPermissionsForModule,
  moduleForPath,
  type CrudAction,
} from '@/lib/route-permissions';

/**
 * CRUD abilities for a module (or the current route's module).
 * Access is derived only from server-resolved abilities. While they load, checks fail closed.
 */
export function useModulePermissions(moduleOrNull?: string | null) {
  const pathname = usePathname() || '/';
  const { can, loading, abilities } = usePermissions();
  const moduleKey = moduleOrNull ?? moduleForPath(pathname);

  return useMemo(() => {
    const perms = moduleKey ? crudPermissionsForModule(moduleKey) : null;
    const check = (action: CrudAction) => {
      if (!perms) return true;
      if (loading || abilities.length === 0) return false;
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
