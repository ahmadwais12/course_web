'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { API_MUTATED_EVENT } from '@/lib/client-fetch-cache';

type DataRefreshContextValue = {
  tick: number;
  notify: () => void;
};

const DataRefreshContext = createContext<DataRefreshContextValue>({
  tick: 0,
  notify: () => {},
});

/**
 * Bumps a counter after a successful mutation so the current page remounts and
 * reloads fresh data. The shared fetch cache is cleared by the mutation layer,
 * so that reload never serves stale records.
 *
 * This used to also subscribe to 15 realtime tables and remount the whole page
 * on any remote change; that kept every page busy for no visible benefit, so
 * automatic cross-user refresh was removed in favour of explicit mutation
 * refreshes.
 */
export function DataRefreshProvider({ children }: { children: React.ReactNode }) {
  const [tick, setTick] = useState(0);
  const timerRef = useRef<number | null>(null);

  const notify = useCallback(() => {
    if (typeof document !== 'undefined' && document.querySelector('[role="dialog"]')) {
      return;
    }
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setTick((value) => value + 1);
    }, 250);
  }, []);

  useEffect(() => {
    const onMutated = () => notify();
    window.addEventListener(API_MUTATED_EVENT, onMutated);
    return () => {
      window.removeEventListener(API_MUTATED_EVENT, onMutated);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [notify]);

  const value = useMemo(() => ({ tick, notify }), [tick, notify]);
  return <DataRefreshContext.Provider value={value}>{children}</DataRefreshContext.Provider>;
}

export function useDataRefresh() {
  return useContext(DataRefreshContext);
}

/** Re-run a page loader whenever live data changes. */
export function useLiveData(load: () => void) {
  const { tick } = useDataRefresh();
  const skipFirst = useRef(true);
  useEffect(() => {
    if (skipFirst.current) {
      skipFirst.current = false;
      return;
    }
    load();
  }, [tick, load]);
}
