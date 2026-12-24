'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

export const DROPDOWN_PAGE_SIZE = 10;

export function DropdownCircleProgress({ label = 'Loading' }: { label?: string }) {
  return (
    <span
      className="inline-flex items-center gap-2 text-muted-foreground"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span
        className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#88b6ff] border-t-transparent"
        aria-hidden
      />
      <span className="truncate text-sm">{label}…</span>
    </span>
  );
}

/** Show the first page, then append the next page when the menu is scrolled. */
export function useDropdownInfiniteScroll({
  total,
  resetKey,
  open,
  selectedIndex = -1,
}: {
  total: number;
  resetKey: string;
  open: boolean;
  selectedIndex?: number;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const loadingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(DROPDOWN_PAGE_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const selectedNeed =
      selectedIndex >= 0
        ? Math.ceil((selectedIndex + 1) / DROPDOWN_PAGE_SIZE) * DROPDOWN_PAGE_SIZE
        : DROPDOWN_PAGE_SIZE;
    setVisibleCount(Math.max(DROPDOWN_PAGE_SIZE, selectedNeed));
    setLoadingMore(false);
    loadingRef.current = false;
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [resetKey, open, selectedIndex]);

  const loadMore = useCallback(() => {
    if (loadingRef.current || visibleCount >= total) return;
    loadingRef.current = true;
    setLoadingMore(true);
    timerRef.current = window.setTimeout(() => {
      setVisibleCount((count) => Math.min(count + DROPDOWN_PAGE_SIZE, total));
      setLoadingMore(false);
      loadingRef.current = false;
      timerRef.current = null;
    }, 160);
  }, [total, visibleCount]);

  const onScroll = useCallback(
    (event: React.UIEvent<HTMLUListElement>) => {
      const el = event.currentTarget;
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 28) loadMore();
    },
    [loadMore]
  );

  useEffect(() => {
    if (!open || loadingMore) return;
    const el = listRef.current;
    if (!el) return;
    if (visibleCount < total && el.scrollHeight <= el.clientHeight + 4) loadMore();
  }, [open, loadingMore, visibleCount, total, loadMore]);

  return {
    listRef,
    visibleCount: Math.min(visibleCount, Math.max(total, DROPDOWN_PAGE_SIZE)),
    loadingMore,
    onScroll,
    hasMore: visibleCount < total,
  };
}

export function DropdownLoadMoreHint({
  loadingMore,
  hasMore,
}: {
  loadingMore: boolean;
  hasMore: boolean;
}) {
  if (!loadingMore) return null;
  return (
    <li className="flex items-center justify-center px-3 py-2">
      <DropdownCircleProgress label="Loading more" />
    </li>
  );
}
