'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { clearSessionBackup } from '@/lib/auth-session';
import { useLanguage } from '@/context/LanguageContext';
import { usePermissions } from '@/context/PermissionsContext';
import BrandLogo from '@/components/BrandLogo';
import { useAIStatus } from '@/components/ai/useAIChat';
import {
  AI_ASSISTANT_NAV_ITEM,
  DASHBOARD_NAV_ITEM,
  ID_CARDS_NAV_ITEM,
  SIDEBAR_SECTIONS,
  isNavItemActive,
  type SidebarGroup,
  type SidebarItem,
  type SidebarSection,
} from '@/lib/sidebar-nav';
import { viewPermissionForHref } from '@/lib/route-permissions';
import { isPlatformRole } from '@/lib/platform-access';
import {
  PORTALS,
  portalFromPathname,
  portalsForNav,
  showWorkspaceNav,
} from '@/lib/portals';
import { APP_NAME } from '@/lib/branding';
import { createClient } from '@/lib/supabase/client';
import { invalidateClientCache } from '@/lib/client-fetch-cache';
import {
  SIDEBAR_WIDTH_COLLAPSED,
  SIDEBAR_WIDTH_EXPANDED,
  useSidebarCollapsed,
} from '@/hooks/useSidebarCollapsed';

type NavBucket = {
  id: string;
  label: string;
  icon?: LucideIcon;
  pinned?: boolean;
  items: SidebarItem[];
};

type NavSection = {
  id: string;
  label: string;
  icon?: LucideIcon;
  groups: NavBucket[];
};

type StoredUser = {
  name?: string | null;
  email?: string | null;
  role?: string | null;
  avatarUrl?: string | null;
};

function storedRoleFallback(propRole?: string) {
  return propRole;
}

function readStoredUser(): StoredUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem('emis_user');
    return raw ? (JSON.parse(raw) as StoredUser) : null;
  } catch {
    return null;
  }
}

function initialsFrom(name?: string | null, email?: string | null) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function itemMatchesQuery(item: SidebarItem, query: string, lang: 'en' | 'dr' | 'ps') {
  if (!query) return true;
  return `${item.label[lang]} ${item.href} ${item.description ?? ''}`
    .toLowerCase()
    .includes(query);
}

function sectionBuckets(section: SidebarSection): SidebarGroup[] {
  if (section.groups?.length) return [...section.groups];
  return [{ id: section.id, label: section.label, icon: section.icon, items: section.items }];
}

function isItemActive(pathname: string, item: SidebarItem) {
  if (
    item.href.startsWith('/student') ||
    item.href.startsWith('/guardian') ||
    item.href.startsWith('/teacher') ||
    item.href.startsWith('/employee') ||
    item.href.startsWith('/leave')
  ) {
    if (item.href.split('/').length === 2) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }
  return isNavItemActive(pathname, item);
}

function bucketHasActive(pathname: string, items: SidebarItem[]) {
  return items.some((item) => isItemActive(pathname, item));
}

function NavLink({
  item,
  pathname,
  lang,
  collapsed,
  onNavigate,
}: {
  item: SidebarItem;
  pathname: string;
  lang: 'en' | 'dr' | 'ps';
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const active = isItemActive(pathname, item);
  const Icon = item.icon || Layers;
  return (
    <li className={cn(collapsed && 'w-full')}>
      <Link
        href={item.href}
        prefetch
        scroll={false}
        onClick={onNavigate}
        title={collapsed ? item.label[lang] : undefined}
        aria-label={collapsed ? item.label[lang] : undefined}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group relative flex items-center transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand)]/50',
          collapsed
            ? 'mx-auto size-10 justify-center rounded-lg'
            : 'gap-2.5 rounded-lg py-2 pl-2 pr-2.5 text-[0.92rem]',
          active
            ? 'bg-muted font-semibold text-foreground'
            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
          collapsed &&
            active &&
            'bg-[color:var(--brand)]/15 text-[color:var(--brand)] ring-1 ring-[color:var(--brand)]/40'
        )}
      >
        {!collapsed && (
          <span
            aria-hidden
            className={cn(
              'absolute start-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-[color:var(--brand)] transition-opacity',
              active ? 'opacity-100' : 'opacity-0'
            )}
          />
        )}
        <span
          className={cn(
            'grid shrink-0 place-items-center rounded-md transition-colors',
            !collapsed && 'size-7',
            active
              ? 'bg-[color:var(--brand)]/15 text-[color:var(--brand)]'
              : 'text-muted-foreground/80 group-hover:text-foreground'
          )}
        >
          <Icon className="size-[1.05rem]" />
        </span>
        {!collapsed && <span className="truncate">{item.label[lang]}</span>}
      </Link>
    </li>
  );
}

function SidebarNavBody({
  collapsed,
  role,
  onNavigate,
  query,
  setQuery,
}: {
  collapsed: boolean;
  role?: string;
  onNavigate?: () => void;
  query: string;
  setQuery: (value: string) => void;
}) {
  const pathname = usePathname() || '/dashboard';
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { can, loading: permsLoading, role: abilitiesRole, abilities } = usePermissions();
  const effectiveRole = storedRoleFallback(role);
  const [storedUser, setStoredUser] = useState<StoredUser | null>(null);
  const { status: aiStatus } = useAIStatus(lang);
  const { toggle } = useSidebarCollapsed();
  const [openBucketId, setOpenBucketId] = useState<string | null>(null);
  const [openSectionIds, setOpenSectionIds] = useState<Set<string>>(new Set());
  const navRef = useRef<HTMLElement | null>(null);
  const navScrollRef = useRef(0);
  const platformAccess =
    isPlatformRole(effectiveRole) ||
    isPlatformRole(storedUser?.role) ||
    isPlatformRole(abilitiesRole);
  const navRole =
    [effectiveRole, storedUser?.role, abilitiesRole].find((value) => isPlatformRole(value)) ||
    effectiveRole;

  useEffect(() => {
    setStoredUser(readStoredUser());
  }, [role]);

  const canSeeModuleItem = (item: SidebarItem) => {
    if (platformAccess) return true;
    const viewPerm = viewPermissionForHref(item.href);
    if (!viewPerm) return true;
    if (permsLoading) return false;
    return can(viewPerm);
  };

  const canSeeItem = (item: SidebarItem) => {
    if (!canSeeModuleItem(item)) return false;
    if (!item.requires) return true;
    if (platformAccess) return true;
    if (item.requires === 'aiPlatformAdmin') return Boolean(aiStatus?.isPlatformAdmin);
    if (item.requires === 'aiOrgAdmin') {
      return Boolean(aiStatus?.canManageOrganization || aiStatus?.isPlatformAdmin);
    }
    return Boolean(aiStatus?.available || aiStatus?.isPlatformAdmin);
  };

  const portalIds = portalsForNav(navRole);
  const includeWorkspace = showWorkspaceNav(navRole);
  const activePortal = portalFromPathname(pathname);
  const showDashboard = includeWorkspace && canSeeItem(DASHBOARD_NAV_ITEM);
  const showAssistant = includeWorkspace && canSeeItem(AI_ASSISTANT_NAV_ITEM);
  const showIdCards = includeWorkspace && canSeeItem(ID_CARDS_NAV_ITEM);
  const normalizedQuery = query.trim().toLowerCase();
  const searching = normalizedQuery.length > 0;

  const buckets = useMemo(() => {
    const list: NavBucket[] = [];

    const overviewItems = [
      ...(showDashboard ? [DASHBOARD_NAV_ITEM] : []),
      ...(showIdCards ? [ID_CARDS_NAV_ITEM] : []),
      ...(showAssistant ? [AI_ASSISTANT_NAV_ITEM] : []),
    ];
    if (overviewItems.length) {
      list.push({ id: 'overview', label: 'Overview', pinned: true, items: overviewItems });
    }

    // Main sidebar lists portal homes only. Inner pages appear after that
    // portal is opened, so the dashboard is not filled with Student · Overview.
    if (portalIds.length) {
      list.push({
        id: 'portals',
        label: t.portals,
        icon: Layers,
        items: portalIds.map((id) => {
          const meta = PORTALS[id];
          return {
            href: meta.basePath,
            icon: meta.icon,
            label: meta.label,
          } satisfies SidebarItem;
        }),
      });
    }

    if (activePortal && portalIds.includes(activePortal)) {
      for (const section of PORTALS[activePortal].nav) {
        const items = section.items
          .filter((item) => canSeeModuleItem(item))
          .map(
            (item) =>
              ({
                href: item.href,
                icon: item.icon,
                label: item.label,
              }) satisfies SidebarItem
          );
        if (!items.length) continue;
        list.push({
          id: `portal/${activePortal}/${section.id}`,
          label: section.label[lang],
          icon: section.icon,
          items,
        });
      }
    }

    if (!searching) return list;
    return list
      .map((bucket) => ({
        ...bucket,
        items: bucket.items.filter((item) => itemMatchesQuery(item, normalizedQuery, lang)),
      }))
      .filter((bucket) => bucket.items.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    showDashboard,
    showAssistant,
    showIdCards,
    activePortal,
    includeWorkspace,
    portalIds.join(','),
    searching,
    normalizedQuery,
    lang,
    t.portals,
    permsLoading,
    effectiveRole,
    navRole,
    platformAccess,
    abilities.length,
    aiStatus?.available,
    aiStatus?.isPlatformAdmin,
    aiStatus?.canManageOrganization,
  ]);

  const workspaceSections = useMemo(() => {
    if (!includeWorkspace) return [] as NavSection[];
    const sections: NavSection[] = [];
    for (const section of SIDEBAR_SECTIONS) {
      const groups: NavBucket[] = [];
      for (const group of sectionBuckets(section)) {
        const items = group.items
          .filter(canSeeItem)
          .filter((item) => itemMatchesQuery(item, normalizedQuery, lang));
        if (!items.length) continue;
        groups.push({
          id: `${section.id}/${group.id}`,
          label: group.label[lang],
          icon: group.icon || section.icon,
          items,
        });
      }
      if (!groups.length) continue;
      sections.push({
        id: section.id,
        label: section.label[lang],
        icon: section.icon,
        groups,
      });
    }
    return sections;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    includeWorkspace,
    searching,
    normalizedQuery,
    lang,
    permsLoading,
    effectiveRole,
    navRole,
    platformAccess,
    abilities.length,
    aiStatus?.available,
    aiStatus?.isPlatformAdmin,
    aiStatus?.canManageOrganization,
  ]);

  const bucketKey = [
    ...buckets.map((bucket) => bucket.id),
    ...workspaceSections.flatMap((section) => section.groups.map((group) => group.id)),
  ].join('|');

  const rememberNavScroll = () => {
    navScrollRef.current = navRef.current?.scrollTop ?? 0;
  };

  const toggleSection = (id: string) => {
    rememberNavScroll();
    setOpenSectionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useLayoutEffect(() => {
    if (navRef.current) navRef.current.scrollTop = navScrollRef.current;
  }, [openSectionIds, openBucketId]);

  // Follow the route, including after a portal page tree appears.
  // Add the active section without closing others, so opening a dropdown
  // does not collapse a long list and jump the sidebar back to the top.
  useEffect(() => {
    if (searching) return;
    const idsToOpen: string[] = [];
    const overviewBucket = buckets.find((bucket) => bucket.id === 'overview');
    if (overviewBucket && bucketHasActive(pathname, overviewBucket.items)) {
      idsToOpen.push('overview');
    }
    const portalsBucket = buckets.find((bucket) => bucket.id === 'portals');
    if (portalsBucket && (bucketHasActive(pathname, portalsBucket.items) || Boolean(activePortal))) {
      idsToOpen.push('portals');
    }
    const activeBucket = buckets.find(
      (bucket) =>
        !bucket.pinned &&
        bucket.id !== 'overview' &&
        bucket.id !== 'portals' &&
        bucketHasActive(pathname, bucket.items)
    );
    if (activeBucket) {
      setOpenBucketId(activeBucket.id);
    }
    for (const section of workspaceSections) {
      const activeGroup = section.groups.find((group) => bucketHasActive(pathname, group.items));
      if (activeGroup) {
        idsToOpen.push(section.id);
        setOpenBucketId(activeGroup.id);
        break;
      }
    }
    if (!idsToOpen.length) return;
    setOpenSectionIds((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const id of idsToOpen) {
        if (!next.has(id)) {
          next.add(id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reopen when the route or bucket list changes
  }, [pathname, searching, bucketKey, activePortal]);

  const displayName = storedUser?.name || storedUser?.email || APP_NAME;
  const displayRole = (storedUser?.role || effectiveRole || 'user').replace(/_/g, ' ');
  const initials = initialsFrom(storedUser?.name, storedUser?.email);
  const profileActive = pathname.startsWith('/settings') || pathname.startsWith('/users');

  const handleLogout = async () => {
    try {
      await fetch('/api/users/login-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_type: 'logout', details: { source: 'sidebar' } }),
      });
    } catch {
      /* best-effort */
    }
    const supabase = createClient();
    window.localStorage.setItem('pouyan:session-logout', String(Date.now()));
    await supabase.auth.signOut();
    invalidateClientCache();
    window.localStorage.removeItem('emis_user');
    window.localStorage.removeItem('emis_role');
    clearSessionBackup();
    router.replace('/login');
    router.refresh();
  };

  const handleNavigate = () => {
    onNavigate?.();
    if (searching) setQuery('');
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={cn(
          'flex shrink-0 items-center border-b border-border/60',
          collapsed ? 'flex-col gap-2 px-2 py-4' : 'gap-2 px-3.5 py-4'
        )}
      >
        <BrandLogo
          size={collapsed ? 28 : 32}
          showName={!collapsed}
          className={cn(collapsed ? 'justify-center' : 'min-w-0')}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'hidden size-7 shrink-0 place-items-center rounded-md border border-border/70 text-muted-foreground transition-colors hover:border-[color:var(--brand)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand)]/50 lg:grid',
            !collapsed && 'ms-auto'
          )}
        >
          {collapsed ? <PanelLeftOpen className="size-3.5" /> : <PanelLeftClose className="size-3.5" />}
        </button>
      </div>

      {!collapsed && (
        <div className="shrink-0 border-b border-border/60 px-2.5 py-2.5">
          <label className="relative block">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground/60" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pages…"
              className="h-9 w-full rounded-lg border border-border/70 bg-background/70 pe-8 ps-8 text-sm text-foreground outline-none ring-[color:var(--brand)]/40 placeholder:text-muted-foreground/55 focus-visible:ring-2"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            ) : null}
          </label>
        </div>
      )}

      <nav
        ref={navRef}
        aria-label="Main navigation"
        className={cn(
          'flex-1 overflow-y-auto overflow-x-hidden py-3 [overflow-anchor:none]',
          collapsed ? 'px-2' : 'px-2.5'
        )}
        onScroll={() => {
          navScrollRef.current = navRef.current?.scrollTop ?? 0;
        }}
      >
        {buckets.length === 0 && workspaceSections.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-muted-foreground">No pages found.</p>
        ) : (
          <>
            {buckets.map((bucket, index) => {
              const BucketIcon = bucket.id === 'overview' ? LayoutDashboard : bucket.icon || Layers;
              const active = bucketHasActive(pathname, bucket.items);
              const isSectionText = bucket.id === 'overview' || bucket.id === 'portals';
              const isPortalPages = bucket.id.startsWith('portal/');
              const showPortalPagesLabel =
                isPortalPages &&
                Boolean(activePortal) &&
                buckets.findIndex((entry) => entry.id.startsWith('portal/')) === index;
              // Portal inner pages stay visible after that portal is opened.
              const isOpen =
                searching ||
                isPortalPages ||
                (isSectionText ? openSectionIds.has(bucket.id) : openBucketId === bucket.id);

              return (
                <div
                  key={bucket.id}
                  className={cn(
                    collapsed
                      ? index > 0 && 'mt-2.5 border-t border-border/60 pt-2.5'
                      : 'mb-1.5 last:mb-0'
                  )}
                >
                  {showPortalPagesLabel && !collapsed && activePortal ? (
                    <p className="px-2 pb-1.5 pt-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-muted-foreground/80">
                      {PORTALS[activePortal].shortName[lang]}
                    </p>
                  ) : null}

                  {isSectionText ? (
                    <button
                      type="button"
                      onClick={() => toggleSection(bucket.id)}
                      aria-expanded={isOpen}
                      title={collapsed ? bucket.label : undefined}
                      className={cn(
                        'flex items-center gap-2 rounded-lg text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand)]/50',
                        collapsed
                          ? 'mx-auto size-10 justify-center'
                          : 'h-9 w-full px-2',
                        active || isOpen
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                        collapsed &&
                          active &&
                          'bg-[color:var(--brand)]/15 text-[color:var(--brand)] ring-1 ring-[color:var(--brand)]/40'
                      )}
                    >
                      {collapsed ? (
                        <BucketIcon className="size-[1.05rem]" />
                      ) : (
                        <>
                          <span className="min-w-0 flex-1 truncate text-[0.68rem] font-bold uppercase tracking-[0.18em] text-muted-foreground/80">
                            {bucket.label}
                          </span>
                          <ChevronDown
                            className={cn(
                              'size-3.5 shrink-0 text-muted-foreground/70 transition-transform duration-200',
                              isOpen && 'rotate-180'
                            )}
                          />
                        </>
                      )}
                    </button>
                  ) : isPortalPages ? (
                    !collapsed ? (
                      <p className="px-2 pb-1 pt-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground/70">
                        {bucket.label}
                      </p>
                    ) : null
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setOpenBucketId((prev) => (prev === bucket.id ? null : bucket.id))
                      }
                      aria-expanded={isOpen}
                      title={collapsed ? bucket.label : undefined}
                      className={cn(
                        'flex items-center gap-2 rounded-lg text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand)]/50',
                        collapsed
                          ? 'mx-auto size-10 justify-center'
                          : 'h-9 w-full px-2',
                        active || isOpen
                          ? 'bg-muted/80 text-foreground'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                        collapsed &&
                          active &&
                          'bg-[color:var(--brand)]/15 text-[color:var(--brand)] ring-1 ring-[color:var(--brand)]/40'
                      )}
                    >
                      <span
                        className={cn(
                          'grid shrink-0 place-items-center rounded-md',
                          !collapsed && 'size-7',
                          active
                            ? 'bg-[color:var(--brand)]/15 text-[color:var(--brand)]'
                            : 'text-muted-foreground'
                        )}
                      >
                        <BucketIcon className="size-[1.05rem]" />
                      </span>
                      {!collapsed && (
                        <>
                          <span className="min-w-0 flex-1 truncate text-[0.88rem] font-semibold">
                            {bucket.label}
                          </span>
                          <ChevronDown
                            className={cn(
                              'size-4 shrink-0 transition-transform duration-200',
                              isOpen && 'rotate-180'
                            )}
                          />
                        </>
                      )}
                    </button>
                  )}

                  {isOpen && (
                    <ul
                      className={cn(
                        collapsed ? 'mt-1 flex flex-col items-center gap-1' : 'mt-0.5 space-y-0.5',
                        !collapsed && 'ms-2 border-s border-border/70 ps-2'
                      )}
                    >
                      {bucket.items.map((item) => (
                        <NavLink
                          key={`${bucket.id}:${item.href}`}
                          item={item}
                          pathname={pathname}
                          lang={lang}
                          collapsed={collapsed}
                          onNavigate={handleNavigate}
                        />
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}

            {workspaceSections.map((section, sectionIndex) => {
              const SectionIcon = section.icon || Layers;
              const sectionActive = section.groups.some((group) =>
                bucketHasActive(pathname, group.items)
              );
              const sectionOpen = searching || openSectionIds.has(section.id);
              return (
                <div
                  key={section.id}
                  className={cn(
                    collapsed
                      ? (buckets.length > 0 || sectionIndex > 0) && 'mt-2.5 border-t border-border/60 pt-2.5'
                      : 'mb-2 last:mb-0'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={sectionOpen}
                    title={collapsed ? section.label : undefined}
                    className={cn(
                      'flex items-center gap-2 rounded-lg text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand)]/50',
                      collapsed
                        ? 'mx-auto size-10 justify-center'
                        : 'h-9 w-full px-2',
                      sectionActive || sectionOpen
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                      collapsed &&
                        sectionActive &&
                        'bg-[color:var(--brand)]/15 text-[color:var(--brand)] ring-1 ring-[color:var(--brand)]/40'
                    )}
                  >
                    {collapsed ? (
                      <SectionIcon className="size-[1.05rem]" />
                    ) : (
                      <>
                        <span className="min-w-0 flex-1 truncate text-[0.68rem] font-bold uppercase tracking-[0.18em] text-muted-foreground/80">
                          {section.label}
                        </span>
                        <ChevronDown
                          className={cn(
                            'size-3.5 shrink-0 text-muted-foreground/70 transition-transform duration-200',
                            sectionOpen && 'rotate-180'
                          )}
                        />
                      </>
                    )}
                  </button>

                  {sectionOpen && (
                    <div
                      className={cn(
                        collapsed ? 'mt-1 flex flex-col items-center gap-1' : 'mt-0.5',
                        !collapsed && 'ms-2 border-s border-border/70 ps-2'
                      )}
                    >
                      {section.groups.map((group, groupIndex) => (
                        <div key={group.id} className={cn(!collapsed && groupIndex > 0 && 'mt-2')}>
                          {!collapsed && section.groups.length > 1 ? (
                            <p className="px-2 pb-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground/70">
                              {group.label}
                            </p>
                          ) : null}
                          <ul
                            className={cn(
                              collapsed ? 'flex flex-col items-center gap-1' : 'space-y-0.5'
                            )}
                          >
                            {group.items.map((item) => (
                              <NavLink
                                key={`${group.id}:${item.href}`}
                                item={item}
                                pathname={pathname}
                                lang={lang}
                                collapsed={collapsed}
                                onNavigate={handleNavigate}
                              />
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
      </nav>

      <div className={cn('shrink-0 border-t border-border/60', collapsed ? 'px-2 py-3' : 'p-3')}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-1.5">
            <Link
              href="/settings"
              onClick={handleNavigate}
              title="Profile"
              aria-label="Profile"
              className={cn(
                'grid size-10 place-items-center overflow-hidden rounded-full transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand)]/50',
                profileActive
                  ? 'ring-2 ring-[color:var(--brand)]'
                  : 'ring-2 ring-border hover:ring-[color:var(--brand)]/60'
              )}
            >
              {storedUser?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={storedUser.avatarUrl} alt="" className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-items-center bg-[#142033] text-[0.62rem] font-semibold text-white">
                  {initials}
                </span>
              )}
            </Link>
            <button
              type="button"
              title="Log out"
              aria-label="Log out"
              onClick={() => void handleLogout()}
              className="grid size-9 place-items-center rounded-lg text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-border/70 bg-background/70 p-1.5">
            <Link
              href="/settings"
              onClick={handleNavigate}
              className={cn(
                'flex min-w-0 items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand)]/50',
                profileActive ? 'bg-muted' : 'hover:bg-muted/60'
              )}
            >
              {storedUser?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={storedUser.avatarUrl}
                  alt=""
                  className="size-8 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#142033] text-[0.62rem] font-semibold text-white">
                  {initials}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-foreground">
                  {displayName}
                </span>
                <span className="block truncate text-[0.6rem] uppercase tracking-[0.08em] text-muted-foreground">
                  {displayRole}
                </span>
              </span>
            </Link>
            <div className="mt-1 grid grid-cols-2 gap-1">
              <Link
                href="/settings"
                onClick={handleNavigate}
                className="flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[0.66rem] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand)]/50"
              >
                <UserRound className="size-3.5" /> Profile
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[0.66rem] font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40"
              >
                <LogOut className="size-3.5" /> Log out
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Sidebar({ role }: { role?: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const pathname = usePathname() || '/dashboard';
  const { isRTL } = useLanguage();
  const { collapsed: desktopCollapsed } = useSidebarCollapsed();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <div className={cn('lg:hidden fixed top-4 z-50', isRTL ? 'right-4' : 'left-4')}>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex size-10 items-center justify-center rounded-md border border-border bg-card text-foreground shadow-sm"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <aside
        className={cn(
          'pointer-events-auto fixed bottom-4 top-4 z-40 hidden overflow-hidden rounded-2xl border border-border/80 bg-card text-foreground shadow-[0_24px_60px_-32px_rgba(20,32,51,0.45)] transition-[width] duration-300 lg:block dark:border-white/10 dark:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.7)]',
          isRTL ? 'right-4' : 'left-4'
        )}
        style={{ width: desktopCollapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED }}
      >
        <SidebarNavBody
          collapsed={desktopCollapsed}
          role={role}
          query={query}
          setQuery={setQuery}
        />
      </aside>

      {mobileOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={cn(
              'pointer-events-auto fixed bottom-3 top-3 z-40 w-[300px] overflow-hidden rounded-2xl border border-border/80 bg-card text-foreground shadow-xl lg:hidden',
              isRTL ? 'right-3' : 'left-3'
            )}
          >
            <SidebarNavBody
              collapsed={false}
              role={role}
              query={query}
              setQuery={setQuery}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </>
      )}
    </>
  );
}
