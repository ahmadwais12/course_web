'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SelectOption } from './SearchableSelect';
import {
  fieldInvalidClass,
  fieldOverlaySearchClass,
  fieldTriggerClass,
  fieldTriggerOpenClass,
} from '@/components/ports/fieldStyles';
import FieldOverlay from '@/components/ui/FieldOverlay';
import {
  DropdownCircleProgress,
  DropdownLoadMoreHint,
  useDropdownInfiniteScroll,
} from '@/components/ui/DropdownPager';

type MultiSelectProps = {
  value: string[];
  onChange: (value: string[]) => void;
  options: SelectOption[];
  placeholder?: string;
  filterPlaceholder?: string;
  disabled?: boolean;
  loading?: boolean;
  filter?: boolean;
  clearable?: boolean;
  maxSelectedLabels?: number;
  invalid?: boolean;
  className?: string;
};

/** KMS-style PrimeVue MultiSelect (filter + chips) */
export default function MultiSelect({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  filterPlaceholder = 'Search',
  disabled = false,
  loading,
  filter = true,
  clearable = true,
  maxSelectedLabels = 5,
  invalid = false,
  className,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [optionsSettled, setOptionsSettled] = useState(options.length > 0);
  const rootRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const optionsMounted = useRef(false);
  const optionsKey = useMemo(
    () => options.map((option) => `${option.value}:${option.label}`).join('\0'),
    [options]
  );
  const showLoading =
    options.length === 0 &&
    value.length === 0 &&
    (loading === true || (loading !== false && !optionsSettled));

  const selectedOptions = useMemo(
    () => options.filter((o) => value.includes(o.value)),
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  const selectedIndex = filtered.findIndex((option) => value.includes(option.value));
  const { listRef, visibleCount, loadingMore, onScroll, hasMore } = useDropdownInfiniteScroll({
    total: filtered.length,
    resetKey: `${query}\0${optionsKey}`,
    open,
    selectedIndex,
  });
  const visibleRows = filtered.slice(0, visibleCount);

  useEffect(() => {
    if (!optionsMounted.current) {
      optionsMounted.current = true;
      if (options.length > 0) setOptionsSettled(true);
      return;
    }
    setOptionsSettled(true);
  }, [optionsKey, options.length]);

  useEffect(() => {
    if (loading === false || options.length > 0) setOptionsSettled(true);
  }, [loading, options.length]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target) || overlayRef.current?.contains(target)) return;
      setOpen(false);
      setQuery('');
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  useEffect(() => {
    if (open && filter) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open, filter]);

  const toggle = (v: string) => {
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  };

  const visibleChips = selectedOptions.slice(0, maxSelectedLabels);
  const extraCount = selectedOptions.length - visibleChips.length;

  return (
    <div ref={rootRef} className={cn('relative w-full', className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'emis-multiselect',
          fieldTriggerClass,
          open && fieldTriggerOpenClass,
          invalid && fieldInvalidClass
        )}
      >
        <div className="flex-1 flex flex-wrap gap-1.5 min-w-0">
          {showLoading ? (
            <DropdownCircleProgress />
          ) : selectedOptions.length === 0 ? (
            <span className="text-muted-foreground py-0.5">{placeholder}</span>
          ) : null}
          {visibleChips.map((opt) => (
            <span
              key={opt.value}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-accent text-accent-foreground border border-border"
              onClick={(e) => e.stopPropagation()}
            >
              {opt.label}
              <span
                role="button"
                tabIndex={-1}
                className="hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(opt.value);
                }}
              >
                <X size={12} />
              </span>
            </span>
          ))}
          {extraCount > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-muted border border-border text-muted-foreground">
              +{extraCount} more
            </span>
          )}
        </div>
        {clearable && value.length > 0 && !disabled && (
          <span
            role="button"
            tabIndex={-1}
            className="p-0.5 rounded hover:bg-background text-muted-foreground shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onChange([]);
            }}
          >
            <X size={14} />
          </span>
        )}
        <ChevronDown
          size={16}
          className={cn(
            'text-muted-foreground transition-transform shrink-0',
            open && 'rotate-180'
          )}
        />
      </button>

      <FieldOverlay open={open} anchorRef={rootRef} overlayRef={overlayRef} className="emis-multiselect-overlay">
        {filter && (
          <div className="border-b border-border p-2">
            <div className={fieldOverlaySearchClass}>
              <Search size={14} className="shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={filterPlaceholder}
                className="w-full border-0 bg-transparent p-0 text-sm outline-none focus:ring-0"
              />
            </div>
          </div>
        )}
        {showLoading ? (
          <div className="flex items-center justify-center px-3 py-6">
            <DropdownCircleProgress />
          </div>
        ) : (
          <>
            <ul
              ref={listRef}
              onScroll={onScroll}
              className="max-h-[220px] min-h-[8rem] flex-1 overflow-y-auto py-1"
            >
              {visibleRows.length === 0 && (
                <li className="px-3 py-2 text-sm text-muted-foreground">No results</li>
              )}
              {visibleRows.map((opt) => {
                const checked = value.includes(opt.value);
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      className={cn(
                        'emis-multiselect-item flex w-full items-center gap-2 px-3 py-2 text-sm text-left',
                        checked
                          ? 'bg-primary/10 text-foreground'
                          : 'text-foreground hover:bg-muted'
                      )}
                      onClick={() => toggle(opt.value)}
                    >
                      <span
                        className={cn(
                          'w-4 h-4 rounded border flex items-center justify-center shrink-0',
                          checked
                            ? 'bg-primary border-primary text-primary-foreground'
                            : 'border-border'
                        )}
                      >
                        {checked && <Check size={12} />}
                      </span>
                      <span className="flex-1 truncate">{opt.label}</span>
                    </button>
                  </li>
                );
              })}
              <DropdownLoadMoreHint loadingMore={loadingMore} hasMore={hasMore} />
            </ul>
          </>
        )}
        {value.length > 0 && (
          <div className="px-3 py-2 border-t border-border text-xs text-green-600 dark:text-green-400">
            {value.length} selected
          </div>
        )}
      </FieldOverlay>
    </div>
  );
}
