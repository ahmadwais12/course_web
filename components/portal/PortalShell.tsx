'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, Layers, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import PageLoader from '@/components/ports/PageLoader';
import BrandLogo from '@/components/BrandLogo';
import LanguageSelector from '@/components/LanguageSelector';
import ThemeToggle from '@/components/ThemeToggle';
import NavUserMenu, { type NavUser } from '@/components/NavUserMenu';
import NotificationBell from '@/components/notifications/NotificationBell';
import { useAIStatus } from '@/components/ai/useAIChat';
import { useLanguage } from '@/context/LanguageContext';
import { usePermissions } from '@/context/PermissionsContext';
import { cn } from '@/lib/utils';
import {
  PORTALS,
  canOpenPortal,
  portalHomeForRole,
  portalNavItemActive,
  portalPageLabel,
  portalsForNav,
  type PortalId,
  type PortalNavItem,
} from '@/lib/portals';
import {
  AI_ASSISTANT_NAV_ITEM,
  DASHBOARD_NAV_ITEM,
  SIDEBAR_SECTIONS,
  isNavItemActive,
  type SidebarItem,
  type SidebarSection,
} from '@/lib/sidebar-nav';
import { viewPermissionForHref } from '@/lib/route-permissions';
import { isPlatformRole } from '@/lib/platform-access';
import { SIDEBAR } from '@/lib/sidebar-styles';
import { SOCIAL_LINKS } from '@/lib/branding';
import {
  SidebarCollapseProvider,
  useSidebarCollapsed,
} from '@/hooks/useSidebarCollapsed';
import { RoutePermissionGate } from '@/components/auth/PermissionGate';
import { PortalDataProvider } from '@/components/portal/PortalDataContext';
import { createClient } from '@/lib/supabase/client';
import { restoreBrowserSession, syncBrowserSession } from '@/lib/auth-session';

type Session = { role: string; user: NavUser };

/** Survive layout remounts so portal navigation never flashes the loader. */
let cachedSession: Session | null = null;

const USER_KEY = 'emis_user';

/** Last known profile — lets the portal paint before the network answers. */
function readStoredSession(): Session | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as NavUser;
    if (!stored?.role) return null;
    return {
      role: stored.role,
      user: stored,
    };
  } catch {
    return null;
  }
}

/** Staff / CEO / Super Admin see portal pages + the full workspace nav in one sidebar. */
function showWorkspaceNav(role: string | null | undefined) {
  if (!role) return false;
  return role !== 'guardian' && role !== 'parent' && role !== 'student';
}

/** Portal sections + Portals + every workspace section/group — open by default. */
function defaultOpenSectionIds(portal: PortalId, includeWorkspace: boolean) {
  const ids = new Set<string>([
    ...PORTALS[portal].nav.map((section) => section.id),
    'portals',
  ]);
  if (includeWorkspace) {
    for (const section of SIDEBAR_SECTIONS) {
      ids.add(section.id);
      for (const group of section.groups ?? []) {
        ids.add(`${section.id}/${group.id}`);
      }
    }
  }
  return ids;
}

export default function PortalShell({
  portal,
  children,
}: {
  portal: PortalId;
  children: React.ReactNode;
}) {
  return (
    <SidebarCollapseProvider>
      <PortalShellInner portal={portal}>{children}</PortalShellInner>
    </SidebarCollapseProvider>
  );
}

function PortalShellInner({
  portal,
  children,
}: {
  portal: PortalId;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() || PORTALS[portal].basePath;
  const { isRTL, lang, setLang, t } = useLanguage();
  const meta = PORTALS[portal];

  const [session, setSession] = useState<Session | null>(cachedSession);
  const [open, setOpen] = useState(false);
  const includeWorkspace = showWorkspaceNav(session?.role);
  const {
    collapsed,
    toggle: toggleCollapsed,
    width: sidebarWidth,
    shellPad,
  } = useSidebarCollapsed();
  const [openSections, setOpenSections] = useState<Set<string>>(() =>
    defaultOpenSectionIds(portal, true)
  );

  useEffect(() => {
    setOpenSections(defaultOpenSectionIds(portal, includeWorkspace));
  }, [portal, includeWorkspace]);

  useEffect(() => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      for (const section of meta.nav) {
        if (section.items.some((item) => portalNavItemActive(pathname, item))) {
          next.add(section.id);
        }
      }
      next.add('portals');
      for (const section of SIDEBAR_SECTIONS) {
        if (section.items.some((item) => isNavItemActive(pathname, item))) {
          next.add(section.id);
        }
        for (const group of section.groups ?? []) {
          if (group.items.some((item) => isNavItemActive(pathname, item))) {
            next.add(section.id);
            next.add(`${section.id}/${group.id}`);
          }
        }
      }
      return next;
    });
  }, [pathname, meta.nav]);

  const toggleSection = (id: string) =>
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  useEffect(() => {
    if (session) return;
    const stored = readStoredSession();
    if (stored && canOpenPortal(stored.role, portal)) {
      setSession(stored);
      return;
    }
    let cancelled = false;
    (async () => {
      const authSession = await restoreBrowserSession(createClient());
      const userMeta = authSession?.user?.user_metadata ?? {};
      const role = typeof userMeta.role === 'string' ? userMeta.role : '';
      if (cancelled || !role || !canOpenPortal(role, portal)) return;
      setSession({
        role,
        user: {
          id: authSession?.user.id,
          name: userMeta.full_name || authSession?.user.email,
          email: authSession?.user.email,
          role,
          avatarUrl: userMeta.avatar_url ?? null,
        },
      });
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hydrate once on mount
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const synced = await syncBrowserSession();
        if (!synced.ok) {
          if (synced.unauthorized) throw new Error('unauthenticated');
          const existing = await restoreBrowserSession(createClient());
          if (!existing?.user) throw new Error('unauthenticated');
          return;
        }
        const body = synced.body;

        const role = String(body.role ?? '');
        cachedSession = {
          role,
          user: {
            id: typeof body.id === 'string' ? body.id : undefined,
            name: typeof body.name === 'string' ? body.name : null,
            email: typeof body.email === 'string' ? body.email : null,
            role,
            avatarUrl: typeof body.avatarUrl === 'string' ? body.avatarUrl : null,
          },
        };
        if (!cancelled) window.localStorage.setItem(USER_KEY, JSON.stringify(cachedSession.user));

        if (cancelled) return;

        if (!canOpenPortal(role, portal)) {
          router.replace(portalHomeForRole(role));
          return;
        }
        setSession(cachedSession);
      } catch {
        cachedSession = null;
        if (!cancelled) router.replace('/login');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [portal, router]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const pageLabel = useMemo(() => portalPageLabel(portal, pathname), [portal, pathname]);
  const portalIds = useMemo(() => portalsForNav(session?.role), [session?.role]);
  const { can, loading: permsLoading } = usePermissions();
  const { status: aiStatus } = useAIStatus(lang);

  const canSeePortalNavItem = (item: PortalNavItem) => {
    if (permsLoading || isPlatformRole(session?.role)) return true;
    const viewPerm = viewPermissionForHref(item.href);
    if (!viewPerm) return true;
    return can(viewPerm);
  };

  const canSeeModuleItem = (item: SidebarItem) => {
    if (permsLoading || isPlatformRole(session?.role)) return true;
    const viewPerm = viewPermissionForHref(item.href);
    if (!viewPerm) return true;
    return can(viewPerm);
  };

  const canSeeWorkspaceItem = (item: SidebarItem) => {
    if (!canSeeModuleItem(item)) return false;
    if (!item.requires) return true;
    if (isPlatformRole(session?.role)) return true;
    if (item.requires === 'aiPlatformAdmin') return Boolean(aiStatus?.isPlatformAdmin);
    if (item.requires === 'aiOrgAdmin') return Boolean(aiStatus?.canManageOrganization);
    return Boolean(aiStatus?.available || aiStatus?.isPlatformAdmin);
  };

  const canSeeWorkspaceSection = (section: SidebarSection) => {
    if (section.groups?.length) {
      return section.groups.some((group) => group.items.some(canSeeWorkspaceItem));
    }
    return section.items.some(canSeeWorkspaceItem);
  };

  const tip = (label: string) =>
    collapsed ? <span className={SIDEBAR.tooltip}>{label}</span> : null;

  const linkClass = (active: boolean) =>
    cn(
      SIDEBAR.link,
      active ? SIDEBAR.linkActive : SIDEBAR.linkIdle,
      collapsed && SIDEBAR.linkCollapsed
    );

  const renderWorkspaceLink = (item: SidebarItem) => {
    const active = isNavItemActive(pathname, item);
    return (
      <li key={item.href} className={SIDEBAR.menuItem}>
        <Link
          href={item.href}
          prefetch
          scroll={false}
          title={collapsed ? item.label[lang] : undefined}
          onClick={() => setOpen(false)}
          data-active={active}
          className={linkClass(active)}
        >
          <item.icon />
          {!collapsed && <span>{item.label[lang]}</span>}
          {tip(item.label[lang])}
        </Link>
      </li>
    );
  };

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <PageLoader label="Opening your portal…" />
      </div>
    );
  }

  const showFullWorkspace = showWorkspaceNav(session.role);
  const showDashboard = showFullWorkspace && canSeeWorkspaceItem(DASHBOARD_NAV_ITEM);
  const showAssistant = showFullWorkspace && canSeeWorkspaceItem(AI_ASSISTANT_NAV_ITEM);

  const nav = (
    <nav className={SIDEBAR.content}>
      {(showDashboard || showAssistant) && (
        <div className={SIDEBAR.group}>
          {!collapsed && <div className={SIDEBAR.groupLabel}>Overview</div>}
          <ul className={SIDEBAR.menu}>
            {showDashboard && (
              <li className={SIDEBAR.menuItem}>
                <Link
                  href={DASHBOARD_NAV_ITEM.href}
                  prefetch
                  scroll={false}
                  title={collapsed ? DASHBOARD_NAV_ITEM.label[lang] : undefined}
                  onClick={() => setOpen(false)}
                  data-active={isNavItemActive(pathname, DASHBOARD_NAV_ITEM)}
                  className={linkClass(isNavItemActive(pathname, DASHBOARD_NAV_ITEM))}
                >
                  <DASHBOARD_NAV_ITEM.icon />
                  {!collapsed && <span>{DASHBOARD_NAV_ITEM.label[lang]}</span>}
                  {tip(DASHBOARD_NAV_ITEM.label[lang])}
                </Link>
              </li>
            )}
            {showAssistant && (
              <li className={SIDEBAR.menuItem}>
                <Link
                  href={AI_ASSISTANT_NAV_ITEM.href}
                  prefetch
                  scroll={false}
                  title={collapsed ? AI_ASSISTANT_NAV_ITEM.label[lang] : undefined}
                  onClick={() => setOpen(false)}
                  data-active={isNavItemActive(pathname, AI_ASSISTANT_NAV_ITEM)}
                  className={linkClass(isNavItemActive(pathname, AI_ASSISTANT_NAV_ITEM))}
                >
                  <AI_ASSISTANT_NAV_ITEM.icon />
                  {!collapsed && <span>{AI_ASSISTANT_NAV_ITEM.label[lang]}</span>}
                  {tip(AI_ASSISTANT_NAV_ITEM.label[lang])}
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}

      {meta.nav.map((section) => {
        const items = section.items.filter(canSeePortalNavItem);
        if (!items.length) return null;
        const sectionOpen = collapsed || openSections.has(section.id);
        const sectionActive = items.some((item) => portalNavItemActive(pathname, item));
        return (
          <div key={section.id} className={SIDEBAR.group}>
            {!collapsed && (
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                aria-expanded={sectionOpen}
                className={cn(
                  SIDEBAR.sectionBtn,
                  (sectionActive || sectionOpen) && SIDEBAR.sectionBtnActive
                )}
              >
                <section.icon
                  className={
                    sectionActive ? SIDEBAR.sectionIconAccent : SIDEBAR.sectionIconMuted
                  }
                />
                <span className="flex-1 text-start">{section.label[lang]}</span>
                <ChevronDown
                  className={cn(
                    'ms-auto transition-transform',
                    openSections.has(section.id) && 'rotate-180'
                  )}
                />
              </button>
            )}
            {sectionOpen && (
              <ul className={SIDEBAR.menu}>
                {items.map((item) => {
                  const active = portalNavItemActive(pathname, item);
                  return (
                    <li key={item.href} className={SIDEBAR.menuItem}>
                      <Link
                        href={item.href}
                        prefetch={!item.shared}
                        scroll={false}
                        title={collapsed ? item.label[lang] : undefined}
                        onClick={() => setOpen(false)}
                        data-active={active}
                        className={linkClass(active)}
                      >
                        <item.icon />
                        {!collapsed && <span>{item.label[lang]}</span>}
                        {tip(item.label[lang])}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}

      {portalIds.length > 0 && (
        <div className={SIDEBAR.group}>
          {!collapsed && (
            <button
              type="button"
              onClick={() => toggleSection('portals')}
              className={cn(
                SIDEBAR.sectionBtn,
                openSections.has('portals') && SIDEBAR.sectionBtnActive
              )}
            >
              <Layers className="text-sidebar-primary" />
              <span className="flex-1 text-start">{t.portals}</span>
              <ChevronDown
                className={cn(
                  'ms-auto transition-transform',
                  openSections.has('portals') && 'rotate-180'
                )}
              />
            </button>
          )}
          {(collapsed || openSections.has('portals')) && (
            <ul className={SIDEBAR.menu}>
              {portalIds.map((id) => {
                const item = PORTALS[id];
                const active =
                  pathname === item.basePath || pathname.startsWith(`${item.basePath}/`);
                return (
                  <li key={id} className={SIDEBAR.menuItem}>
                    <Link
                      href={item.basePath}
                      prefetch
                      scroll={false}
                      title={collapsed ? item.label[lang] : undefined}
                      onClick={() => setOpen(false)}
                      data-active={active}
                      className={linkClass(active)}
                    >
                      <item.icon />
                      {!collapsed && <span>{item.label[lang]}</span>}
                      {tip(item.label[lang])}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {showFullWorkspace &&
        SIDEBAR_SECTIONS.filter(canSeeWorkspaceSection).map((section) => {
          const items = section.items.filter(canSeeWorkspaceItem);
          const sectionActive =
            items.some((item) => isNavItemActive(pathname, item)) ||
            (section.groups ?? []).some((group) =>
              group.items
                .filter(canSeeWorkspaceItem)
                .some((item) => isNavItemActive(pathname, item))
            );
          const sectionOpen = collapsed || openSections.has(section.id);
          return (
            <div key={section.id} className={SIDEBAR.group}>
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className={cn(
                    SIDEBAR.sectionBtn,
                    (sectionActive || sectionOpen) && SIDEBAR.sectionBtnActive
                  )}
                >
                  <section.icon
                    className={
                      sectionActive ? SIDEBAR.sectionIconAccent : SIDEBAR.sectionIconMuted
                    }
                  />
                  <span className="flex-1 text-start">{section.label[lang]}</span>
                  <ChevronDown
                    className={cn(
                      'ms-auto transition-transform',
                      openSections.has(section.id) && 'rotate-180'
                    )}
                  />
                </button>
              )}
              {sectionOpen && (
                <div className={cn('w-full text-sm', !collapsed && 'mt-1 space-y-2')}>
                  {section.groups
                    ? section.groups.map((group) => {
                        const groupItems = group.items.filter(canSeeWorkspaceItem);
                        if (!groupItems.length) return null;
                        const GroupIcon = group.icon;
                        const multiBucket = (section.groups?.length ?? 0) > 1;
                        return (
                          <div key={group.id}>
                            {!collapsed && multiBucket && (
                              <div className={cn(SIDEBAR.groupLabel, 'h-7 gap-1.5 px-2')}>
                                {GroupIcon ? (
                                  <GroupIcon className="size-3.5 shrink-0 opacity-70" />
                                ) : null}
                                <span className="truncate">{group.label[lang]}</span>
                              </div>
                            )}
                            <ul
                              className={cn(
                                SIDEBAR.menu,
                                !collapsed && multiBucket && SIDEBAR.menuSub
                              )}
                            >
                              {groupItems.map((item) => renderWorkspaceLink(item))}
                            </ul>
                          </div>
                        );
                      })
                    : (
                      <ul className={SIDEBAR.menu}>
                        {items.map((item) => renderWorkspaceLink(item))}
                      </ul>
                    )}
                </div>
              )}
            </div>
          );
        })}
    </nav>
  );

  return (
    <PortalDataProvider portal={portal}>
      <div
        className={cn(
          'emis-shell flex h-screen h-dvh overflow-hidden bg-background text-foreground',
          isRTL ? 'flex-row-reverse' : 'flex-row'
        )}
      >
        <div
          style={{ width: sidebarWidth }}
          data-variant="floating"
          data-state={collapsed ? 'collapsed' : 'expanded'}
          data-side={isRTL ? 'right' : 'left'}
          className={cn(
            SIDEBAR.shell,
            'z-50 lg:translate-x-0',
            isRTL ? 'right-0' : 'left-0',
            open
              ? 'translate-x-0'
              : isRTL
                ? 'translate-x-full'
                : '-translate-x-full'
          )}
        >
          <aside className={SIDEBAR.aside}>
            <div className={SIDEBAR.header}>
              <div className={cn('flex items-center gap-2', collapsed && 'justify-center')}>
                <BrandLogo
                  size={collapsed ? 24 : 28}
                  showName={false}
                  className="max-w-[75%]"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className={cn(SIDEBAR.collapseBtn, 'ms-auto size-8 justify-center lg:hidden')}
                  aria-label="Close navigation"
                >
                  <X />
                </button>
              </div>
              {!collapsed && (
                <div className={SIDEBAR.portalChip}>
                  <span className={SIDEBAR.portalChipIcon}>
                    <meta.icon className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-sidebar-accent-foreground">
                      {meta.shortName[lang]}
                    </p>
                    <p className={cn('truncate text-[10px]', SIDEBAR.mutedLabel)}>
                      {meta.audience[lang]}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {nav}

            <div className={SIDEBAR.footer}>
              {!collapsed && (
                <div className="flex items-center justify-center gap-1 px-1">
                  {SOCIAL_LINKS.map((link) => (
                    <a
                      key={link.platform}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={SIDEBAR.social}
                      aria-label={link.label}
                      title={link.label}
                    >
                      <span className="text-[11px] font-bold">
                        {link.platform.slice(0, 1).toUpperCase()}
                      </span>
                    </a>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={toggleCollapsed}
                className={cn(SIDEBAR.collapseBtn, collapsed && SIDEBAR.linkCollapsed)}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {collapsed ? (
                  <PanelLeftOpen className="rtl:rotate-180" />
                ) : (
                  <PanelLeftClose className="rtl:rotate-180" />
                )}
                {!collapsed && <span>Collapse</span>}
                {tip(collapsed ? 'Expand sidebar' : 'Collapse sidebar')}
              </button>
            </div>
          </aside>
        </div>

        {open && (
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden"
          />
        )}

        <main
          style={{ ['--admin-shell-pad' as string]: shellPad }}
          className={cn(
            'flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2 transition-[padding] duration-300',
            isRTL ? 'lg:pr-[var(--admin-shell-pad)]' : 'lg:pl-[var(--admin-shell-pad)]'
          )}
        >
          <header className="z-30 mb-3 flex h-16 shrink-0 items-center justify-between gap-2 rounded-2xl border border-border bg-card px-3 shadow-card sm:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded-xl p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={20} />
              </button>
              <span className="hidden h-8 w-8 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--brand)_18%,transparent)] text-[var(--brand-foreground)] sm:flex dark:text-[var(--brand)]">
                <meta.icon size={17} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {meta.name}
                </p>
                <h2 className="truncate text-sm font-bold leading-tight text-foreground">
                  {pageLabel}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <LanguageSelector
                currentLang={lang}
                onLanguageChange={setLang}
                variant="ghost"
                placement="bottom"
              />
              <ThemeToggle />
              <NotificationBell isRTL={isRTL} />
              <NavUserMenu user={{ ...session.user, role: session.user.role || session.role }} />
            </div>
          </header>

          <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overscroll-y-contain overflow-y-auto rounded-2xl bg-background p-1 sm:p-2">
            <RoutePermissionGate>{children}</RoutePermissionGate>
          </div>
        </main>
      </div>
    </PortalDataProvider>
  );
}
