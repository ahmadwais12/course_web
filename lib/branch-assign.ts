export const BRANCH_ASSIGN_PERMISSION = 'branch_assign.view';

/** Roles that may assign a new record to a child branch. */
export const BRANCH_ASSIGN_ROLE_SLUGS = ['ceo', 'super_admin', 'business_admin'] as const;

export function isBranchAssignPermission(name: string) {
  return String(name || '').startsWith('branch_assign.');
}

export function isBranchAssignRole(slug: string | null | undefined) {
  const key = String(slug || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
  return (BRANCH_ASSIGN_ROLE_SLUGS as readonly string[]).includes(key);
}
