'use client';

import React, { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';

type PageChromeValue = {
  filterMenus: number;
  headerMenus: number;
  ready: boolean;
  registerFilterMenu: () => () => void;
  registerHeaderMenu: () => () => void;
};

const PageChromeContext = createContext<PageChromeValue | null>(null);

export function PageChromeProvider({ children }: { children: React.ReactNode }) {
  const [filterMenus, setFilterMenus] = useState(0);
  const [headerMenus, setHeaderMenus] = useState(0);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    setReady(true);
  }, []);

  const registerFilterMenu = useCallback(() => {
    setFilterMenus((count) => count + 1);
    return () => setFilterMenus((count) => Math.max(0, count - 1));
  }, []);

  const registerHeaderMenu = useCallback(() => {
    setHeaderMenus((count) => count + 1);
    return () => setHeaderMenus((count) => Math.max(0, count - 1));
  }, []);

  const value = useMemo(
    () => ({ filterMenus, headerMenus, ready, registerFilterMenu, registerHeaderMenu }),
    [filterMenus, headerMenus, ready, registerFilterMenu, registerHeaderMenu]
  );

  return <PageChromeContext.Provider value={value}>{children}</PageChromeContext.Provider>;
}

export function usePageChrome() {
  return useContext(PageChromeContext);
}

export function useRegisterFilterMenu() {
  const register = usePageChrome()?.registerFilterMenu;
  useLayoutEffect(() => {
    if (!register) return;
    return register();
  }, [register]);
}

export function useRegisterHeaderMenu() {
  const register = usePageChrome()?.registerHeaderMenu;
  useLayoutEffect(() => {
    if (!register) return;
    return register();
  }, [register]);
}
