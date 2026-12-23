'use client';

import React, { Suspense } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Sidebar from './Sidebar';
import { ArrowLeft } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/lib/utils';
import NavUserMenu, { type NavUser } from './NavUserMenu';
import { useDataRefresh } from '@/context/DataRefreshContext';
import AppBreadcrumb from './AppBreadcrumb';
import NotificationBell from './notifications/NotificationBell';
import NetworkStatusBadge from './NetworkStatusBadge';
import AIAssistantWidget from './ai/AIAssistantWidget';
import { RoutePermissionGate } from '@/components/auth/PermissionGate';
import { PageChromeProvider } from '@/components/ports/PageChrome';
import {
  SidebarCollapseProvider,
  useSidebarCollapsed,
} from '@/hooks/useSidebarCollapsed';

function MessagingNavBack() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  if (pathname !== '/messaging' || !searchParams.get('c')) return null;
  return (
    <button
      type="button"
      className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      aria-label="Back to conversations"
      onClick={() => router.push('/messaging')}
    >
      <ArrowLeft size={20} />
    </button>
  );
}

function DashboardLayoutInner({
  children,
  role,
  user,
}: {
  children: React.ReactNode;
  role?: string;
  user?: NavUser | null;
}) {
  const { isRTL, lang, setLang } = useLanguage();
  const pathname = usePathname() || '/dashboard';
  // Bumped only after a successful mutation, so saving a form reloads the page
  // data without remounting on every background change.
  const { tick } = useDataRefresh();
  const { shellPad } = useSidebarCollapsed();
  return (
    <div
      className={cn(
        'emis-shell min-h-svh overflow-hidden bg-background text-foreground'
      )}
    >
      <Sidebar role={role} />

      <main
        style={{ ['--admin-shell-pad' as string]: shellPad }}
        className={cn(
          'relative z-0 flex h-svh min-h-0 min-w-0 flex-col overflow-hidden transition-[padding] duration-300',
          'p-2 pt-14 lg:pt-2',
          isRTL ? 'lg:pr-[var(--admin-shell-pad)]' : 'lg:pl-[var(--admin-shell-pad)]'
        )}
      >
        <header className="relative z-10 mb-3 flex h-16 shrink-0 items-center justify-between rounded-2xl border border-border bg-card px-4 ps-14 shadow-card sm:px-6 lg:ps-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
            <Suspense fallback={null}>
              <MessagingNavBack />
            </Suspense>
            <AppBreadcrumb />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <NetworkStatusBadge />
            <LanguageSelector
              currentLang={lang}
              onLanguageChange={setLang}
              variant="ghost"
              placement="bottom"
            />
            <ThemeToggle />

            <NotificationBell isRTL={isRTL} />
            <NavUserMenu
              user={{
                ...user,
                role: user?.role || role,
              }}
            />
          </div>
        </header>

        <div
          key={pathname.startsWith('/messaging') ? pathname : `${pathname}:${tick}`}
          className={cn(
            'min-h-0 min-w-0 flex-1 overflow-x-hidden overscroll-y-contain rounded-2xl bg-background',
            pathname.startsWith('/messaging') && pathname !== '/messaging/new'
              ? 'flex flex-col overflow-hidden p-0'
              : 'overflow-y-auto p-4 sm:p-6'
          )}
        >
          <RoutePermissionGate>{children}</RoutePermissionGate>
        </div>
      </main>
      <AIAssistantWidget />
    </div>
  );
}

export default function DashboardLayout(props: {
  children: React.ReactNode;
  role?: string;
  user?: NavUser | null;
}) {
  return (
    <SidebarCollapseProvider>
      <PageChromeProvider>
        <DashboardLayoutInner {...props} />
      </PageChromeProvider>
    </SidebarCollapseProvider>
  );
}
