'use client';

import { Fragment, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { PRIVATE_APP_PAGES } from '@/lib/seo-pages';
import { NAV_GROUP_PREFIXES, findNavItem } from '@/lib/sidebar-nav';
import {
  PORTALS,
  portalFromPathname,
  portalPageLabel,
  showWorkspaceNav,
} from '@/lib/portals';

const GROUP_PREFIXES = new Set<string>(NAV_GROUP_PREFIXES);

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  business: 'Business',
  create: 'Create',
  branches: 'Branches',
  ports: 'Portable',
  logs: 'Logs',
  trash: 'Trash',
  'business-types': 'Business Types',
  plans: 'Plans',
  'messaging-types': 'Messaging Types',
  'student-levels': 'Student Level',
  programs: 'Program',
  durations: 'Duration',
  users: 'Users',
  permissions: 'Permissions',
  roles: 'Roles',
  hr: 'HR',
  staff: 'Staff',
  attendance: 'Attendance',
  recruitment: 'Recruitment',
  support: 'Support',
  'call-center': 'Call Center',
  tickets: 'Tickets',
  messages: 'Messages',
  social: 'Social',
  messaging: 'Messaging',
  new: 'New',
  observers: 'System Viewer',
  directory: 'Visitors',
  profile: 'Profile',
  settings: 'Settings',
  students: 'Students',
  notifications: 'Notifications',
  courses: 'Courses',
  classes: 'Classes',
  grades: 'Grades',
  payments: 'Payments',
  salaries: 'Salaries',
  reports: 'Reports',
  books: 'Books',
  feedback: 'Feedback',
  leaves: 'Leaves',
  compliance: 'Compliance',
  student: 'Student Portal',
  guardian: 'Guardian Portal',
  teacher: 'Teacher Portal',
  employee: 'Employee Portal',
  leave: 'Leave Portal',
};

function storedRole(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = window.localStorage.getItem('emis_user');
    if (raw) {
      const parsed = JSON.parse(raw) as { role?: string | null };
      if (parsed.role) return parsed.role;
    }
  } catch {
    /* ignore */
  }
  return window.localStorage.getItem('emis_role') || undefined;
}

function labelFor(path: string, segment: string) {
  const portal = portalFromPathname(path);
  if (portal && path === PORTALS[portal].basePath) {
    return PORTALS[portal].name;
  }
  if (portal && path.startsWith(`${PORTALS[portal].basePath}/`)) {
    const page = portalPageLabel(portal, path);
    if (page && page !== PORTALS[portal].name) return page;
  }
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  const page = PRIVATE_APP_PAGES.find((item) => item.path === path);
  if (page) return page.title;
  const navItem = findNavItem(path);
  if (navItem) return navItem.label.en;
  if (/^[0-9a-f-]{16,}$/i.test(segment)) {
    return path.startsWith('/messaging/') ? 'Profile' : 'Details';
  }
  return segment
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default function AppBreadcrumb() {
  const pathname = usePathname() || '/dashboard';
  const parts = pathname.split('/').filter(Boolean);
  const portal = portalFromPathname(pathname);
  // Read role after mount so SSR HTML matches the first client paint.
  const [role, setRole] = useState<string | undefined>(undefined);
  useEffect(() => {
    setRole(storedRole());
  }, []);
  const includeWorkspace = showWorkspaceNav(role);

  const crumbs = parts.map((segment, index) => {
    const href = `/${parts.slice(0, index + 1).join('/')}`;
    return {
      href,
      label: labelFor(href, segment),
      current: index === parts.length - 1,
    };
  });

  // Portal-only roles stay rooted in their portal; staff keep Dashboard as home.
  if (portal) {
    if (includeWorkspace && parts[0] !== 'dashboard') {
      crumbs.unshift({ href: '/dashboard', label: 'Dashboard', current: false });
    }
  } else if (parts[0] !== 'dashboard') {
    crumbs.unshift({ href: '/dashboard', label: 'Dashboard', current: false });
  }

  if (crumbs.length === 0) {
    crumbs.push({ href: '/dashboard', label: 'Dashboard', current: true });
  }

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap overflow-hidden text-[13px]">
        {crumbs.map((crumb, index) => (
          <Fragment key={crumb.href}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem className="min-w-0">
              {crumb.current || GROUP_PREFIXES.has(crumb.href) ? (
                <BreadcrumbPage className="truncate font-semibold text-foreground">{crumb.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink href={crumb.href} className="truncate">
                  {crumb.label}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
