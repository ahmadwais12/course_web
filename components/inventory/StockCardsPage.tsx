'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckSquare, Package, Printer, Square } from 'lucide-react';
import {
  EmptyState,
  ErrorBanner,
  ListPageShell,
  PageHeader,
  PortButton,
  SectionPanel,
  StatCard,
  StatusChip,
} from '@/components/ports';
import BrandedActionButton from '@/components/inventory/BrandedActionButton';
import StockCardDocument from '@/components/inventory/StockCardDocument';
import { useInventoryBranding } from '@/hooks/useInventoryBranding';
import { useListQuery } from '@/hooks/useListQuery';
import type { InventoryTransaction } from '@/lib/inventory-options';
import { buildStockCardLines, type StockCardItem } from '@/lib/stock-card';

type ItemRow = StockCardItem & Record<string, unknown>;

export default function StockCardsPage() {
  const searchParams = useSearchParams();
  const presetId = searchParams.get('item') || '';
  const { brand } = useInventoryBranding();

  const [items, setItems] = useState<ItemRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [txByItem, setTxByItem] = useState<Record<string, InventoryTransaction[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [itemRes, txRes] = await Promise.all([
        fetch('/api/inventory/items'),
        fetch('/api/inventory/transactions'),
      ]);
      const itemData = await itemRes.json();
      const txData = await txRes.json();
      if (!itemRes.ok) throw new Error(itemData.error || 'Failed to load items');
      if (!txRes.ok) throw new Error(txData.error || 'Failed to load transactions');

      const list = (Array.isArray(itemData) ? itemData : []) as ItemRow[];
      setItems(list);

      const grouped: Record<string, InventoryTransaction[]> = {};
      for (const tx of Array.isArray(txData) ? (txData as InventoryTransaction[]) : []) {
        if (!grouped[tx.item_id]) grouped[tx.item_id] = [];
        grouped[tx.item_id].push(tx);
      }
      setTxByItem(grouped);

      if (presetId && list.some((row) => row.id === presetId)) {
        setSelectedIds(new Set([presetId]));
      }
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load stock cards');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [presetId]);

  useEffect(() => {
    void load();
  }, [load]);

  const list = useListQuery({
    items,
    searchKeys: ['item_name', 'bin_card_number', 'unit_label'],
  });

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.has(item.id)),
    [items, selectedIds]
  );

  const movementCount = useMemo(
    () => selectedItems.reduce((sum, item) => sum + (txByItem[item.id]?.length ?? 0), 0),
    [selectedItems, txByItem]
  );

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectVisible = () => {
    setSelectedIds(new Set(list.rows.map((row) => String(row.id))));
  };

  const clearSelection = () => setSelectedIds(new Set());

  const printSelected = () => {
    if (!selectedItems.length) return;
    window.print();
  };

  const printOne = (id: string) => {
    setSelectedIds(new Set([id]));
    window.setTimeout(() => window.print(), 80);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-5 print:hidden">
        <PageHeader
          title="Stock Cards"
          description="Select items, preview branded stock cards, then print. CEO and Super Admin use the system brand; business accounts use their logo and name."
          pill="PRINT SHEET"
          pillTone="live"
          actions={
            <>
              <BrandedActionButton
                brand={brand}
                label="Print selected"
                variant="primary"
                disabled={!selectedItems.length}
                onClick={printSelected}
              >
                <Printer size={16} />
              </BrandedActionButton>
              <PortButton onClick={selectedIds.size ? clearSelection : selectVisible}>
                {selectedIds.size ? <Square size={16} /> : <CheckSquare size={16} />}
                {selectedIds.size ? 'Clear selection' : 'Select page'}
              </PortButton>
            </>
          }
        />

        {error && <ErrorBanner message={error} />}

        <section className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(135deg,rgba(136,182,255,0.22)_0%,transparent_42%,rgba(20,32,51,0.06)_100%)]"
          />
          <div className="relative flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-background/90 p-2 shadow-sm backdrop-blur">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brand.logoUrl}
                alt={brand.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {brand.departmentLabel}
              </p>
              <h2 className="truncate text-xl font-bold tracking-tight text-foreground">
                {brand.name}
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {brand.source === 'business'
                  ? 'Business logo and name appear on every printed stock card.'
                  : 'System logo and name appear on every printed stock card.'}
              </p>
            </div>
            <StatusChip
              tone={brand.source === 'business' ? 'blue' : 'green'}
              label={brand.source === 'business' ? 'Business brand' : 'System brand'}
            />
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard label="Inventory items" value={items.length} accent="blue" hint="Available to print" />
          <StatCard
            label="Selected cards"
            value={selectedItems.length}
            accent="purple"
            hint="Ready in preview"
          />
          <StatCard
            label="Movements shown"
            value={movementCount}
            accent="green"
            hint="Across selected cards"
          />
        </div>

        <ListPageShell
          title="Choose items"
          description="Tick items to build the print preview. Each selected item becomes one stock card page."
          search={list.search}
          onSearchChange={list.setSearch}
          searchPlaceholder="Search item or bin card…"
          columns={[
            {
              key: 'pick',
              header: '',
              render: (row) => {
                const id = String(row.id);
                const checked = selectedIds.has(id);
                return (
                  <button
                    type="button"
                    onClick={() => toggle(id)}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                      checked
                        ? 'border-[#88b6ff] bg-[#88b6ff]/20 text-[#142033]'
                        : 'border-border bg-background text-muted-foreground hover:bg-muted'
                    }`}
                    aria-pressed={checked}
                    aria-label={`Select ${String(row.item_name)}`}
                  >
                    {checked ? <CheckSquare size={16} /> : <Square size={16} />}
                  </button>
                );
              },
            },
            {
              key: 'item',
              header: 'Item',
              render: (row) => (
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#88b6ff]/15 text-[#142033]">
                    <Package size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{String(row.item_name)}</p>
                    <p className="text-xs text-muted-foreground">
                      Bin {String(row.bin_card_number || '—')} · {String(row.unit_label || '—')}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              key: 'qty',
              header: 'On hand',
              align: 'right',
              render: (row) => (
                <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-sm font-semibold tabular-nums">
                  {String(row.quantity)}
                </span>
              ),
            },
            {
              key: 'movements',
              header: 'Movements',
              align: 'right',
              render: (row) => (
                <span className="tabular-nums text-muted-foreground">
                  {txByItem[String(row.id)]?.length ?? 0}
                </span>
              ),
            },
            {
              key: 'print',
              header: '',
              align: 'right',
              render: (row) => (
                <BrandedActionButton
                  brand={brand}
                  label="Print card"
                  onClick={() => printOne(String(row.id))}
                >
                  <Printer size={14} />
                </BrandedActionButton>
              ),
            },
          ]}
          rows={list.rows}
          rowKey={(row) => String(row.id)}
          loading={loading}
          emptyMessage="No inventory items yet."
          page={list.page}
          perPage={list.perPage}
          total={list.total}
          onPageChange={list.setPage}
          onPerPageChange={list.setPerPage}
        />
      </div>

      <SectionPanel
        className="print:border-0 print:bg-transparent print:shadow-none"
        title={selectedItems.length ? 'Print preview' : undefined}
        description={
          selectedItems.length
            ? `${selectedItems.length} stock card${selectedItems.length === 1 ? '' : 's'} · branded for ${brand.name}`
            : undefined
        }
        headerRight={
          selectedItems.length ? (
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <StatusChip tone="blue" label={`${selectedItems.length} ready`} />
              <BrandedActionButton brand={brand} label="Print" variant="primary" onClick={printSelected}>
                <Printer size={16} />
              </BrandedActionButton>
            </div>
          ) : undefined
        }
        bodyClassName={selectedItems.length ? 'bg-muted/30 print:bg-transparent print:p-0' : undefined}
      >
        {selectedItems.length === 0 ? (
          <div className="print:hidden">
            <EmptyState
              title="No stock cards selected"
              description="Select one or more inventory items above to preview and print branded stock cards."
            />
          </div>
        ) : (
          <div className="space-y-6 print:space-y-0">
            {selectedItems.map((item) => (
              <div key={item.id} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{item.item_name}</p>
                    <p className="text-xs text-muted-foreground">
                      Bin {item.bin_card_number || '—'} · On hand {item.quantity}
                      {item.unit_label ? ` ${item.unit_label}` : ''}
                    </p>
                  </div>
                  <BrandedActionButton brand={brand} label="Print this card" onClick={() => printOne(item.id)}>
                    <Printer size={14} />
                  </BrandedActionButton>
                </div>
                <StockCardDocument
                  brand={brand}
                  item={item}
                  lines={buildStockCardLines(item, txByItem[item.id] ?? [], 12)}
                />
              </div>
            ))}
          </div>
        )}
      </SectionPanel>
    </div>
  );
}
