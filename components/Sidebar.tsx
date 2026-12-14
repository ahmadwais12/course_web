'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Layers, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { usePermissions } from '@/context/PermissionsContext';
import BrandLogo from '@/components/BrandLogo';
import { useAIStatus } from '@/components/ai/useAIChat';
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
import { PORTALS, portalsForNav } from '@/lib/portals';

function activeSectionIds(pathname: string) {
  return SIDEBAR_SECTIONS.filter((section) =>
    section.items.some((item) => isNavItemActive(pathname, item))
  ).map((section) => section.id);
}

/** Nested group keys (`section/group`) that contain the current page. */
function activeGroupIds(pathname: string) {
  const ids: string[] = [];
  for (const section of SIDEBAR_SECTIONS) {
    for (const group of section.groups ?? []) {
      if (group.items.some((item) => isNavItemActive(pathname, item))) {
        ids.push(`${section.id}/${group.id}`);
      }
    }
  }
  return ids;
}

export default function Sidebar({ role }: { role?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname() || '/dashboard';
  const { t, lang, isRTL } = useLanguage();
  const { can, loading: permsLoading } = usePermissions();

  const [openSections, setOpenSections] = useState<Set<string>>(
    () =>
      new Set([
        ...activeSectionIds(pathname),
        ...activeGroupIds(pathname),
        'portals',
        'inventory',
      ])
  );

  useEffect(() => {
    const active = [...activeSectionIds(pathname), ...activeGroupIds(pathname)];
    setOpenSections((prev) =>
      active.every((id) => prev.has(id)) ? prev : new Set([...prev, ...active])
    );
  }, [pathname]);

  const toggleSection = (id: string) =>
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

    const { status: aiStatus } = useAIStatus(lang);

  const canSeeModuleItem = (item: SidebarItem) => {
    if (permsLoading || isPlatformRole(role)) return true;
    const viewPerm = viewPermissionForHref(item.href);
    if (!viewPerm) return true;
    return can(viewPerm);
  };

  const canSeeItem = (item: SidebarItem) => {
    if (!canSeeModuleItem(item)) return false;
    if (!item.requires) return true;
    if (item.requires === 'aiPlatformAdmin') return Boolean(aiStatus?.isPlatformAdmin);
    if (item.requires === 'aiOrgAdmin') return Boolean(aiStatus?.canManageOrganization);
    return Boolean(aiStatus?.available || aiStatus?.isPlatformAdmin);
  };

  const canSee = (section: SidebarSection) => {
    if (section.groups?.length) {
      return section.groups.some((group) => group.items.some(canSeeItem));
    }
    return section.items.some(canSeeItem);
  };

  const portalIds = portalsForNav(role);
  const showDashboard = canSeeItem(DASHBOARD_NAV_ITEM);
  const showAssistant = canSeeItem(AI_ASSISTANT_NAV_ITEM);

  const renderTopItem = (item: SidebarItem) => {
    const active = isNavItemActive(pathname, item);
    return (
      <Link
        key={item.href}
        href={item.href}
        prefetch
        scroll={false}
        onClick={() => setIsOpen(false)}
        className={cn(
          'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
          active
            ? 'bg-accent text-accent-foreground shadow-sm ring-1 ring-primary/40'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        )}
      >
        <item.icon
          size={20}
          className={cn(active ? 'text-accent-foreground' : 'text-muted-foreground')}
        />
        {item.label[lang]}
      </Link>
    );
  };

  const renderNavLink = (item: SidebarItem) => {
    const isActive = isNavItemActive(pathname, item);
    return (
      <Link
        key={item.href}
        href={item.href}
        prefetch
        scroll={false}
        onClick={() => setIsOpen(false)}
        className={cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
          isActive
            ? 'bg-accent text-accent-foreground shadow-sm ring-1 ring-primary/40'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
        )}
      >
        <item.icon
          size={18}
          className={cn('shrink-0', isActive ? 'text-accent-foreground' : 'text-muted-foreground')}
        />
        <span className="truncate">{item.label[lang]}</span>
      </Link>
    );
  };

  return (
    <>
      <div className={cn('lg:hidden fixed top-4 z-50', isRTL ? 'right-4' : 'left-4')}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
          className="rounded-xl border border-border bg-card p-2 text-muted-foreground shadow-soft transition-colors hover:text-primary"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/45 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        id="primary-navigation"
        aria-label="Primary navigation"
        className={cn(
          'fixed top-3 bottom-3 z-40 w-64 overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-transform duration-300 ease-in-out lg:translate-x-0',
          isRTL ? 'right-3 border-s' : 'left-3 border-e',
          isOpen
            ? 'translate-x-0'
            : isRTL
              ? 'translate-x-[calc(100%+0.75rem)]'
              : '-translate-x-[calc(100%+0.75rem)]'
        )}
      >
        <div className="flex flex-col h-full">
          <div className="border-b border-border p-6">
            <div className="flex min-w-0 flex-col gap-1">
              <BrandLogo size={36} showName={false} className="max-w-full" />
              <p className="text-xs text-muted-foreground">{t.instituteManager}</p>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {showDashboard && renderTopItem(DASHBOARD_NAV_ITEM)}

            {portalIds.length > 0 && (() => {
              const portalsOpen = openSections.has('portals');
              const portalsActive = portalIds.some(
                (id) =>
                  pathname === PORTALS[id].basePath ||
                  pathname.startsWith(`${PORTALS[id].basePath}/`)
              );
              return (
                <div className="pt-3 mt-2 border-t border-border space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleSection('portals')}
                    aria-expanded={portalsOpen}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                      portalsActive
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <Layers size={20} />
                    <span className="flex-1 text-start">{t.portals}</span>
                    <ChevronDown
                      size={16}
                      className={cn(
                        'transition-transform duration-200',
                        portalsOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  <div
                    inert={!portalsOpen}
                    className={cn(
                      'grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none',
                      portalsOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="mt-1 ms-2 space-y-1 border-s border-border ps-2">
                        {portalIds.map((id) => {
                          const meta = PORTALS[id];
                          const isActive =
                            pathname === meta.basePath ||
                            pathname.startsWith(`${meta.basePath}/`);
                          return (
                            <Link
                              key={id}
                              href={meta.basePath}
                              prefetch
                              scroll={false}
                              onClick={() => setIsOpen(false)}
                              className={cn(
                                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                                isActive
                                  ? 'bg-accent text-accent-foreground shadow-sm ring-1 ring-primary/40'
                                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                              )}
                            >
                              <meta.icon
                                size={18}
                                className={cn(
                                  'shrink-0',
                                  isActive ? 'text-accent-foreground' : meta.accentText
                                )}
                              />
                              <span className="truncate">{meta.label[lang]}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {showAssistant && renderTopItem(AI_ASSISTANT_NAV_ITEM)}

            {SIDEBAR_SECTIONS.filter(canSee).map((section) => {
              const items = section.items.filter(canSeeItem);
              const sectionActive = items.some((item) => isNavItemActive(pathname, item));
              const sectionOpen = openSections.has(section.id);
              return (
                <div key={section.id} className="pt-3 mt-2 border-t border-border space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={sectionOpen}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all',
                      sectionActive
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <section.icon size={20} />
                    <span className="flex-1 text-start">{section.label[lang]}</span>
                    <ChevronDown
                      size={16}
                      className={cn('transition-transform duration-200', sectionOpen && 'rotate-180')}
                    />
                  </button>

                  <div
                    inert={!sectionOpen}
                    className={cn(
                      'grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none',
                      sectionOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    )}
                  >
                    <div className="min-h-0 overflow-hidden">
                      {section.groups ? (
                        <div className="mt-1 ms-2 space-y-1 border-s border-border ps-2">
                          {section.groups.map((group) => {
                            const groupItems = group.items.filter(canSeeItem);
                            if (groupItems.length === 0) return null;
                            const groupKey = `${section.id}/${group.id}`;
                            const groupOpen = openSections.has(groupKey);
                            const groupActive = groupItems.some((item) =>
                              isNavItemActive(pathname, item)
                            );
                            const GroupIcon = group.icon;
                            return (
                              <div key={group.id} className="space-y-1">
                                <button
                                  type="button"
                                  onClick={() => toggleSection(groupKey)}
                                  aria-expanded={groupOpen}
                                  className={cn(
                                    'w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition-all',
                                    groupActive
                                      ? 'bg-muted/70 text-foreground'
                                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                  )}
                                >
                                  {GroupIcon ? <GroupIcon size={16} className="shrink-0" /> : null}
                                  <span className="flex-1 text-start">{group.label[lang]}</span>
                                  <ChevronDown
                                    size={14}
                                    className={cn(
                                      'shrink-0 transition-transform duration-200',
                                      groupOpen && 'rotate-180'
                                    )}
                                  />
                                </button>

                                <div
                                  inert={!groupOpen}
                                  className={cn(
                                    'grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none',
                                    groupOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                                  )}
                                >
                                  <div className="min-h-0 overflow-hidden">
                                    <div className="mt-1 ms-2 space-y-1 border-s border-border ps-2">
                                      {groupItems.map((item) => renderNavLink(item))}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="mt-1 ms-2 space-y-1 border-s border-border ps-2">
                          {items.map((item) => renderNavLink(item))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}
