'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const KEY = 'emis_sidebar_collapsed';

/** Kayan-style floating sidebar widths */
export const SIDEBAR_WIDTH_EXPANDED = '272px';
export const SIDEBAR_WIDTH_COLLAPSED = '76px';
/** Outer inset (matches fixed top/left/bottom-4) + sidebar width for main padding */
export const SIDEBAR_SHELL_PAD_EXPANDED = '304px';
export const SIDEBAR_SHELL_PAD_COLLAPSED = '108px';

type SidebarCollapseValue = {
  collapsed: boolean;
  setCollapsed: (next: boolean | ((prev: boolean) => boolean)) => void;
  toggle: () => void;
  width: string;
  shellPad: string;
};

const SidebarCollapseContext = createContext<SidebarCollapseValue | null>(null);

function readCollapsed() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

function writeCollapsed(value: boolean) {
  try {
    window.localStorage.setItem(KEY, value ? '1' : '0');
  } catch {
    /* ignore */
  }
}

/** One shared collapse state for Sidebar + layout main margin. */
export function SidebarCollapseProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsedState] = useState(false);

  useEffect(() => {
    setCollapsedState(readCollapsed());
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== KEY) return;
      setCollapsedState(event.newValue === '1');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setCollapsed = useCallback((next: boolean | ((prev: boolean) => boolean)) => {
    setCollapsedState((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      writeCollapsed(value);
      return value;
    });
  }, []);

  const toggle = useCallback(() => setCollapsed((value) => !value), [setCollapsed]);

  const value = useMemo<SidebarCollapseValue>(
    () => ({
      collapsed,
      setCollapsed,
      toggle,
      width: collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED,
      shellPad: collapsed ? SIDEBAR_SHELL_PAD_COLLAPSED : SIDEBAR_SHELL_PAD_EXPANDED,
    }),
    [collapsed, setCollapsed, toggle]
  );

  return (
    <SidebarCollapseContext.Provider value={value}>{children}</SidebarCollapseContext.Provider>
  );
}

/** Must be used under SidebarCollapseProvider. */
export function useSidebarCollapsed(): SidebarCollapseValue {
  const ctx = useContext(SidebarCollapseContext);
  if (!ctx) {
    throw new Error('useSidebarCollapsed must be used within SidebarCollapseProvider');
  }
  return ctx;
}
