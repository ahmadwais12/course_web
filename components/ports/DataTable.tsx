'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import EmptyState from './EmptyState';
import BanterLoader from './BanterLoader';
import Pagination from './Pagination';

export type DataColumn<T> = {
  key: string;
  header: string;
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

/**
 * Shared responsive data list.
 * Desktop uses a semantic table; small screens use readable record cards rather
 * than forcing users to pan a wide table horizontally.
 */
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

  const isActionColumn = (column: DataColumn<T>) => /action|open|operation/i.test(column.key);
  const isImageColumn = (column: DataColumn<T>) => /image|photo|avatar|picture/i.test(column.key);
  const primaryColumn =
    columns.find((column) => !isActionColumn(column) && !isImageColumn(column)) ?? columns[0];
  const imageColumns = columns.filter(isImageColumn);
  const actionColumns = columns.filter(isActionColumn);
  const detailColumns = columns.filter(
    (column) => column !== primaryColumn && !isImageColumn(column) && !isActionColumn(column)
  );

  const renderCell = (column: DataColumn<T>, row: T, index: number) =>
    column.render
      ? column.render(row, index)
      : String((row as Record<string, unknown>)[column.key] ?? '—');

  return (
    <div className={cn('w-full min-w-0 max-w-full', className)}>
      {loading ? (
        <div className="flex min-h-[240px] w-full items-center justify-center py-12">
          <BanterLoader label="Loading…" />
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {rows.map((row, index) => (
              <article
                key={rowKey(row, index)}
                className="min-w-0 overflow-hidden rounded-xl border border-border bg-card p-3 shadow-sm"
              >
                <div className="flex min-w-0 items-start gap-3">
                  {imageColumns.length > 0 ? (
                    <div className="shrink-0">
                      {imageColumns.map((column) => (
                        <React.Fragment key={column.key}>
                          {renderCell(column, row, index)}
                        </React.Fragment>
                      ))}
                    </div>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    {primaryColumn ? (
                      <>
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                          {primaryColumn.header}
                        </p>
                        <div className="break-words text-sm font-semibold text-foreground">
                          {renderCell(primaryColumn, row, index)}
                        </div>
                      </>
                    ) : null}
                  </div>
                </div>

                {detailColumns.length > 0 ? (
                  <dl className="mt-3 grid min-w-0 grid-cols-1 gap-x-4 gap-y-2 border-t border-border pt-3 sm:grid-cols-2">
                    {detailColumns.map((column) => (
                      <div key={column.key} className="min-w-0">
                        <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                          {column.header}
                        </dt>
                        <dd className="mt-0.5 break-words text-sm text-foreground">
                          {renderCell(column, row, index)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                {actionColumns.length > 0 ? (
                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
                    {actionColumns.map((column) => (
                      <React.Fragment key={column.key}>
                        {renderCell(column, row, index)}
                      </React.Fragment>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
            {rows.length === 0 && <EmptyState message={emptyMessage} />}
          </div>

          <div className="hidden min-w-0 max-w-full overflow-x-auto overscroll-x-contain md:block">
            <table className="w-max min-w-full border-collapse whitespace-nowrap text-start">
              <thead>
                <tr className="bg-muted">
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      className={cn(
                        'whitespace-nowrap border-b border-border px-4 py-2.5 text-start text-[11px] font-semibold uppercase tracking-wide text-muted-foreground',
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
                          'whitespace-nowrap px-4 py-3 text-start text-sm text-foreground',
                          col.align === 'right' && 'text-end',
                          col.align === 'center' && 'text-center',
                          col.className
                        )}
                      >
                        {renderCell(col, row, index)}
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
