'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import EmptyState from './EmptyState';
import Pagination from './Pagination';
import { TableSkeleton } from './Skeleton';

export type DataColumn<T> = {
  key: string;
  header: React.ReactNode;
  className?: string;
  align?: 'left' | 'right' | 'center';
  render?: (row: T, index: number) => React.ReactNode;
};

type DataTableProps<T> = {
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  /** Pagination (client or server) */
  page?: number;
  perPage?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
};

/** Shared table design + optional pagination footer */
export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  emptyMessage = 'No data found.',
  className,
  page,
  perPage,
  total,
  onPageChange,
  onPerPageChange,
}: DataTableProps<T>) {
  const showPager =
    typeof page === 'number' &&
    typeof perPage === 'number' &&
    typeof total === 'number' &&
    onPageChange &&
    onPerPageChange;

  return (
    <div className={cn('w-full min-w-0 max-w-full', className)}>
      {loading ? (
        <div className="min-h-[240px] w-full py-2">
          <TableSkeleton rows={6} cols={Math.max(columns.length, 1)} />
        </div>
      ) : (
        <>
          <div className="min-w-0 max-w-full overflow-x-auto overscroll-x-contain">
            <table className="w-max min-w-full border-collapse whitespace-nowrap text-start">
              <thead>
                <tr className="bg-muted">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={cn(
                        'whitespace-nowrap border-b border-border px-4 py-2.5 text-start text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300',
                        col.align === 'right' && 'text-end',
                        col.align === 'center' && 'text-center',
                        col.className
                      )}
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={rowKey(row, index)}
                    className="border-b border-border last:border-0 hover:bg-muted"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          'whitespace-nowrap px-4 py-3 text-start text-sm text-slate-950 dark:text-slate-50',
                          col.align === 'right' && 'text-end',
                          col.align === 'center' && 'text-center',
                          col.className
                        )}
                      >
                        {col.render
                          ? col.render(row, index)
                          : String((row as Record<string, unknown>)[col.key] ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <EmptyState message={emptyMessage} />}
          </div>
          {showPager && (
            <Pagination
              page={page!}
              perPage={perPage!}
              total={total!}
              onPageChange={onPageChange!}
              onPerPageChange={onPerPageChange!}
              disabled={loading}
            />
          )}
        </>
      )}
    </div>
  );
}
