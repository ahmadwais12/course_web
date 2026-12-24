'use client';

import { usePermissions } from '@/context/PermissionsContext';
import { BRANCH_ASSIGN_PERMISSION } from '@/lib/branch-assign';
import { isPlatformRole } from '@/lib/platform-access';

/** Who may see the optional branch picker on create forms. */
export function useBranchAssign() {
  const { can, role, loading } = usePermissions();
  const isPlatform = !loading && isPlatformRole(role);
  const canAssignBranch = !loading && (isPlatform || can(BRANCH_ASSIGN_PERMISSION));
  return {
    loading,
    isPlatform,
    canAssignBranch,
    showBranchPicker: canAssignBranch && !isPlatform,
  };
}
