'use client';

import React from 'react';
import type { StockCardBrand } from '@/lib/stock-card-branding';
import type { StockCardItem, StockCardLine } from '@/lib/stock-card';

type Props = {
  brand: StockCardBrand;
  item: StockCardItem;
  lines: StockCardLine[];
  printedAt?: string;
};

/** Enhanced printable stock card (classic logistic form, refined layout). */
export default function StockCardDocument({ brand, item, lines, printedAt }: Props) {
  const stamp =
    printedAt ||
    new Date().toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

  const filled = lines.filter((line) => line.type).length;

  return (
    <article className="stock-card mx-auto w-full max-w-[210mm] break-after-page overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-[0_18px_50px_-28px_rgba(15,23,42,0.35)] print:max-w-none print:rounded-none print:border-0 print:shadow-none print:break-after-page">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#88b6ff] via-[#5b8fe8] to-[#142033] print:h-1 print:bg-[#142033]" />

      <header className="relative px-5 pt-5 pb-4 sm:px-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(ellipse_at_top_left,_rgba(136,182,255,0.18),_transparent_55%)] print:hidden" />
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 shadow-sm print:h-14 print:w-14 print:rounded-md print:shadow-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brand.logoUrl}
                alt={brand.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                {brand.departmentLabel}
              </p>
              <h1 className="truncate text-[1.35rem] font-bold leading-tight tracking-tight text-slate-900">
                {brand.name}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                {brand.source === 'business' ? 'Business stock register' : 'System stock register'}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <div className="inline-flex items-center rounded-full border border-slate-900/10 bg-slate-900 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white print:rounded-sm print:bg-slate-900">
              Stock Card
            </div>
            <p className="mt-2 text-[11px] text-slate-500">Printed {stamp}</p>
            <p className="text-[11px] font-medium text-slate-700">
              {filled} movement{filled === 1 ? '' : 's'}
            </p>
          </div>
        </div>
      </header>

      <section className="mx-5 mb-4 grid grid-cols-2 overflow-hidden rounded-xl border border-slate-300 sm:mx-6 sm:grid-cols-4 print:rounded-none">
        <Meta label="Item" value={item.item_name} wide />
        <Meta label="Bin card" value={item.bin_card_number || '—'} mono />
        <Meta label="Unit" value={item.unit_label || '—'} />
        <Meta label="On hand" value={String(item.quantity)} emphasize />
        {item.description ? (
          <Meta label="Description" value={item.description} wide className="sm:col-span-4" />
        ) : null}
      </section>

      <div className="mx-5 mb-5 overflow-hidden rounded-xl border border-slate-900 sm:mx-6 print:rounded-none">
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr className="bg-[#142033] text-white print:bg-slate-900">
              <Th className="w-[11%]">Date</Th>
              <Th className="w-[22%]">From / To</Th>
              <Th className="w-[8%]">Type</Th>
              <Th className="w-[10%] text-right">Qty</Th>
              <Th className="w-[8%]">Unit</Th>
              <Th className="w-[11%] text-right">Balance</Th>
              <Th className="w-[12%]">Invoice</Th>
              <Th className="w-[18%]">Remarks</Th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => {
              const blank = !line.type;
              return (
                <tr
                  key={line.id}
                  className={`align-top ${
                    blank
                      ? 'bg-white'
                      : index % 2 === 0
                        ? 'bg-white'
                        : 'bg-slate-50 print:bg-slate-50'
                  }`}
                >
                  <Td className={blank ? 'h-9' : ''}>{line.date || '\u00a0'}</Td>
                  <Td>{line.fromTo || '\u00a0'}</Td>
                  <Td>
                    {line.type === 'in' ? (
                      <TypePill tone="in" />
                    ) : line.type === 'out' ? (
                      <TypePill tone="out" />
                    ) : (
                      '\u00a0'
                    )}
                  </Td>
                  <Td className="text-right tabular-nums font-medium">
                    {line.quantity == null ? '\u00a0' : line.quantity}
                  </Td>
                  <Td>{line.unit || '\u00a0'}</Td>
                  <Td className="text-right tabular-nums font-semibold text-slate-900">
                    {line.balance == null ? '\u00a0' : line.balance}
                  </Td>
                  <Td className="font-mono text-[11px]">{line.invoice || '\u00a0'}</Td>
                  <Td className="text-slate-600">{line.remarks || '\u00a0'}</Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <footer className="mx-5 mb-5 grid grid-cols-1 gap-3 sm:mx-6 sm:grid-cols-3 print:gap-4">
        <SignOff label="Prepared by" />
        <SignOff label="Checked by" />
        <SignOff label="Approved by" />
      </footer>
    </article>
  );
}

function Meta({
  label,
  value,
  wide,
  mono,
  emphasize,
  className = '',
}: {
  label: string;
  value: string;
  wide?: boolean;
  mono?: boolean;
  emphasize?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`border-b border-r border-slate-200 bg-slate-50/80 px-3 py-2.5 last:border-b-0 sm:border-b-0 ${
        wide ? 'col-span-2' : ''
      } ${className}`}
    >
      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p
        className={`mt-0.5 break-words leading-snug ${
          emphasize ? 'text-base font-bold text-slate-900' : 'text-sm font-semibold text-slate-800'
        } ${mono ? 'font-mono text-[13px]' : ''}`}
      >
        {value}
      </p>
    </div>
  );
}

function TypePill({ tone }: { tone: 'in' | 'out' }) {
  const isIn = tone === 'in';
  return (
    <span
      className={`inline-flex min-w-[2.4rem] items-center justify-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide print:rounded-sm ${
        isIn
          ? 'bg-emerald-100 text-emerald-800 print:bg-transparent print:text-slate-900 print:ring-1 print:ring-slate-900'
          : 'bg-rose-100 text-rose-800 print:bg-transparent print:text-slate-900 print:ring-1 print:ring-slate-900'
      }`}
    >
      {isIn ? 'In' : 'Out'}
    </span>
  );
}

function Th({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`border border-slate-800 px-2.5 py-2.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] ${className}`}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <td className={`border border-slate-200 px-2.5 py-2.5 ${className}`}>{children}</td>
  );
}

function SignOff({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-3 py-3 print:rounded-none print:bg-transparent">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <div className="mt-10 border-t border-slate-400 pt-1.5 text-[11px] text-slate-500">
        Name / Signature / Date
      </div>
    </div>
  );
}
