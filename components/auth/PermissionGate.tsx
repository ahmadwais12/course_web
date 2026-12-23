'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldOff } from 'lucide-react';
import { usePermissions } from '@/context/PermissionsContext';
import { useModulePermissions } from '@/hooks/useModulePermissions';
import { EmptyState, PageSkeleton, PortButton } from '@/components/ports';
import {
  permissionForPath,
  type CrudAction,
} from '@/lib/route-permissions';
import { requiredActionForPath } from '@/lib/permission-actions';

type PermissionGateProps = {
  /** Explicit permission name, e.g. `students.view`. */
  permission?: string;
  /** Module key; uses create/edit/delete/view for `action`. */
  module?: string;
  action?: CrudAction;
  /** When set, resolve module/permission from this path (defaults to current via hook). */
  path?: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
};

function Denied({ required }: { required: string | null }) {
  const router = useRouter();
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-4">
      <EmptyState
        message={
          required
            ? `You need the “${required}” permission to open this page.`
            : 'You do not have permission to open this page.'
        }
      >
        <div className="mt-4 flex flex-col items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-muted text-muted-foreground">
            <ShieldOff size={22} />
          </span>
          <PortButton variant="secondary" onClick={() => router.push('/dashboard')}>
            Back to dashboard
          </PortButton>
        </div>
      </EmptyState>
    </div>
  );
}

/**
 * Block page content unless the signed-in user has the required ability.
 * Prefer `module` + `action` (defaults to view) or resolve from `path`.
 */
export default function PermissionGate({
  permission,
  module,
  action = 'view',
  path,
  children,
  fallback,
}: PermissionGateProps) {
  const { can, loading } = usePermissions();
  const fromRoute = useModulePermissions(module);

  const required =
    permission ||
    (path ? permissionForPath(path, action) : null) ||
    (module ? `${module}.${action}` : fromRoute.permissions?.[action] || null);

  if (loading || fromRoute.loading) {
    return <PageSkeleton />;
  }
  const allowed = required ? can(required) : fromRoute.canView;
  if (!allowed) {
    return <>{fallback ?? <Denied required={required} />}</>;
  }

  return <>{children}</>;
}

/** Thin wrapper: gate current route with `.view`, or `.create` on create pages. */
export function RoutePermissionGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const { loading, permissions, can } = useModulePermissions();
  const { loading: permsLoading } = usePermissions();

  if (loading || permsLoading) {
    return <PageSkeleton />;
  }
  if (!permissions) {
    return <Denied required={null} />;
  }

  const action = requiredActionForPath(pathname);
  if (!can(action)) {
    return <Denied required={permissions[action]} />;
  }

  return <>{children}</>;
}
