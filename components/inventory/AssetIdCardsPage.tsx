'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckSquare, Download, FileText, Printer, Square } from 'lucide-react';
import {
  Dropdown,
  EmptyState,
  ErrorBanner,
  InputField,
  ListPageShell,
  PageHeader,
  PortButton,
  SectionPanel,
  StatCard,
  StatusChip,
  type SelectOption,
} from '@/components/ports';
import AssetIdCard from '@/components/inventory/AssetIdCard';
import BrandedActionButton from '@/components/inventory/BrandedActionButton';
import { toast } from '@/components/ui/Toast';
import { useInventoryBranding } from '@/hooks/useInventoryBranding';
import { useListQuery } from '@/hooks/useListQuery';
import {
  clampLayout,
  computeAssetIdCardFit,
  DEFAULT_ASSET_ID_LAYOUT,
  PAGE_PRESETS,
  type AssetIdCardData,
  type AssetIdCardLayout,
  type PagePresetKey,
} from '@/lib/asset-id-card';
import {
  buildAssetIdCardsHtml,
  downloadAssetIdCardsWord,
  printAssetIdCardsPdf,
} from '@/lib/asset-id-card-export';

type AssetRow = AssetIdCardData & Record<string, unknown>;

const PAGE_OPTIONS: SelectOption[] = Object.entries(PAGE_PRESETS).map(([value, preset]) => ({
  value,
  label: `${preset.label} (${preset.widthMm} × ${preset.heightMm} mm)`,
}));

const ROW_OPTIONS: SelectOption[] = [
  { value: '1', label: '1 per row' },
  { value: '2', label: '2 per row' },
  { value: '3', label: '3 per row' },
  { value: '4', label: '4 per row' },
];

export default function AssetIdCardsPage() {
  const { brand } = useInventoryBranding();
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [layout, setLayout] = useState<AssetIdCardLayout>(DEFAULT_ASSET_ID_LAYOUT);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/inventory/assets');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load assets');
      const rows = (Array.isArray(data) ? data : []).map((row: Record<string, unknown>) => ({
        id: String(row.id),
        tag_number: String(row.tag_number ?? ''),
        asset_name: String(row.asset_name ?? ''),
        category_name: String(row.category_name ?? ''),
        serial_number: String(row.serial_number ?? ''),
        department: String(row.department ?? ''),
        holder_name: String(row.holder_name ?? ''),
        location: String(row.location ?? ''),
      })) as AssetRow[];
      setAssets(rows);
      setSelectedIds(new Set(rows.map((row) => row.id)));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load assets');
      setAssets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const list = useListQuery({
    items: assets,
    searchKeys: ['asset_name', 'tag_number', 'serial_number', 'department', 'holder_name', 'location'],
  });

  const fit = useMemo(() => computeAssetIdCardFit(layout), [layout]);

  const selectedAssets = useMemo(
    () => assets.filter((asset) => selectedIds.has(asset.id)),
    [assets, selectedIds]
  );

  const pagesNeeded = fit.cardsPerPage
    ? Math.ceil(selectedAssets.length / fit.cardsPerPage)
    : 0;

  const patchLayout = (partial: Partial<AssetIdCardLayout>) => {
    setLayout((prev) => clampLayout({ ...prev, ...partial }));
  };

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectVisible = () => setSelectedIds(new Set(list.rows.map((row) => String(row.id))));
  const clearSelection = () => setSelectedIds(new Set());
  const selectAll = () => setSelectedIds(new Set(assets.map((row) => row.id)));

  const buildHtml = () =>
    buildAssetIdCardsHtml({
      assets: selectedAssets,
      brand,
      layout,
      origin: window.location.origin,
    });

  const onPrint = () => {
    if (!selectedAssets.length || !fit.fits) return;
    window.print();
  };

  const onPdf = async () => {
    if (!selectedAssets.length || !fit.fits) return;
    setExporting(true);
    try {
      printAssetIdCardsPdf(buildHtml());
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not open PDF print dialog');
    } finally {
      setExporting(false);
    }
  };

  const onWord = async () => {
    if (!selectedAssets.length || !fit.fits) return;
    setExporting(true);
    try {
      downloadAssetIdCardsWord(buildHtml());
      toast.success('Word file downloaded');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not build Word file');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-5 print:hidden">
        <PageHeader
          title="Asset ID Cards"
          description="Print dark Asset Identification cards with QR codes. Set width, height, and cards per row — we calculate how many fit per page. Export PDF or Word."
          pill="PRINT SHEET"
          pillTone="live"
          actions={
            <>
              <BrandedActionButton
                brand={brand}
                label="Print"
                variant="primary"
                disabled={!selectedAssets.length || !fit.fits}
                onClick={onPrint}
              >
                <Printer size={16} />
              </BrandedActionButton>
              <PortButton onClick={onPdf} disabled={!selectedAssets.length || !fit.fits || exporting}>
                <Download size={16} /> PDF
              </PortButton>
              <PortButton onClick={onWord} disabled={!selectedAssets.length || !fit.fits || exporting}>
                <FileText size={16} /> Word
              </PortButton>
            </>
          }
        />

        {error && <ErrorBanner message={error} />}

        <section className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(135deg,rgba(136,182,255,0.18)_0%,transparent_45%,rgba(20,32,51,0.08)_100%)]"
          />
          <div className="relative flex flex-wrap items-center gap-4 px-5 py-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-background p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.logoUrl} alt={brand.name} className="max-h-full max-w-full object-contain" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Card brand
              </p>
              <h2 className="truncate text-lg font-bold">{brand.name}</h2>
              <p className="text-sm text-muted-foreground">
                {brand.source === 'business'
                  ? 'Business logo and name print on each card.'
                  : 'System logo and name print on each card (CEO / Super Admin).'}
              </p>
            </div>
            <StatusChip
              tone={brand.source === 'business' ? 'blue' : 'green'}
              label={brand.source === 'business' ? 'Business' : 'System'}
            />
          </div>
        </section>

        <SectionPanel
          title="Card size & layout"
          description="Width and height are in millimeters. Cards per row is what you want; fit shows what actually fits on the page."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <InputField
              label="Width (mm)"
              type="number"
              min={40}
              max={210}
              step={1}
              value={String(layout.cardWidthMm)}
              onChange={(e) => patchLayout({ cardWidthMm: Number(e.target.value) })}
            />
            <InputField
              label="Height (mm)"
              type="number"
              min={30}
              max={297}
              step={1}
              value={String(layout.cardHeightMm)}
              onChange={(e) => patchLayout({ cardHeightMm: Number(e.target.value) })}
            />
            <Dropdown
              label="Cards per row"
              value={String(layout.cardsPerRow)}
              onChange={(value) => patchLayout({ cardsPerRow: Number(value) })}
              options={ROW_OPTIONS}
            />
            <InputField
              label="Gap (mm)"
              type="number"
              min={0}
              max={30}
              step={1}
              value={String(layout.gapMm)}
              onChange={(e) => patchLayout({ gapMm: Number(e.target.value) })}
            />
            <InputField
              label="Page margin (mm)"
              type="number"
              min={0}
              max={40}
              step={1}
              value={String(layout.marginMm)}
              onChange={(e) => patchLayout({ marginMm: Number(e.target.value) })}
            />
            <Dropdown
              label="Page size"
              value={layout.page}
              onChange={(value) => patchLayout({ page: value as PagePresetKey })}
              options={PAGE_OPTIONS}
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Fits per row"
              value={fit.cardsPerRow}
              accent="blue"
              hint={`Requested ${layout.cardsPerRow}`}
            />
            <StatCard label="Rows per page" value={fit.rowsPerPage} accent="purple" hint="From height + gap" />
            <StatCard
              label="Cards per page"
              value={fit.cardsPerPage}
              accent="green"
              hint={`${layout.cardWidthMm}×${layout.cardHeightMm} mm`}
            />
            <StatCard
              label="Pages needed"
              value={pagesNeeded}
              accent="gold"
              hint={`${selectedAssets.length} selected`}
            />
          </div>

          {fit.reason ? (
            <p className="mt-3 text-sm text-amber-700 dark:text-amber-300">{fit.reason}</p>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Printable area {fit.usableWidthMm.toFixed(0)} × {fit.usableHeightMm.toFixed(0)} mm on{' '}
              {PAGE_PRESETS[layout.page].label}. With this size you get{' '}
              <strong>{fit.cardsPerPage}</strong> card{fit.cardsPerPage === 1 ? '' : 's'} per page
              ({fit.cardsPerRow} × {fit.rowsPerPage}).
            </p>
          )}
        </SectionPanel>

        <div className="flex flex-wrap gap-2">
          <PortButton onClick={selectAll} disabled={!assets.length}>
            <CheckSquare size={16} /> Select all
          </PortButton>
          <PortButton onClick={selectVisible} disabled={!list.rows.length}>
            Select page
          </PortButton>
          <PortButton onClick={clearSelection} disabled={!selectedIds.size}>
            <Square size={16} /> Clear
          </PortButton>
          <StatusChip tone="blue" label={`${selectedAssets.length} selected`} />
        </div>

        <ListPageShell
          title="Assets"
          description="Select which assets get an identification card."
          search={list.search}
          onSearchChange={list.setSearch}
          searchPlaceholder="Search tag, name, serial, department…"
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
                    aria-label={`Select ${String(row.asset_name)}`}
                  >
                    {checked ? <CheckSquare size={16} /> : <Square size={16} />}
                  </button>
                );
              },
            },
            {
              key: 'asset',
              header: 'Asset',
              render: (row) => (
                <div>
                  <p className="font-semibold">{String(row.asset_name)}</p>
                  <p className="text-xs text-muted-foreground">
                    {String(row.tag_number || '—')} · {String(row.category_name || 'Uncategorized')}
                  </p>
                </div>
              ),
            },
            {
              key: 'holder',
              header: 'Assigned to',
              render: (row) => String(row.holder_name || '—'),
            },
            {
              key: 'dept',
              header: 'Department',
              render: (row) => String(row.department || '—'),
            },
            {
              key: 'loc',
              header: 'Location',
              render: (row) => String(row.location || '—'),
            },
          ]}
          rows={list.rows}
          rowKey={(row) => String(row.id)}
          loading={loading}
          emptyMessage="No assets registered yet."
          page={list.page}
          perPage={list.perPage}
          total={list.total}
          onPageChange={list.setPage}
          onPerPageChange={list.setPerPage}
        />
      </div>

      <SectionPanel
        className="print:border-0 print:bg-transparent print:shadow-none"
        title={selectedAssets.length ? 'Print preview' : undefined}
        description={
          selectedAssets.length
            ? `${selectedAssets.length} card(s) · ${fit.cardsPerPage || 0}/page · ${pagesNeeded} page(s)`
            : undefined
        }
        headerRight={
          selectedAssets.length ? (
            <div className="flex flex-wrap gap-2 print:hidden">
              <PortButton variant="primary" onClick={onPrint} disabled={!fit.fits}>
                <Printer size={16} /> Print
              </PortButton>
              <PortButton onClick={onPdf} disabled={!fit.fits || exporting}>
                <Download size={16} /> PDF
              </PortButton>
              <PortButton onClick={onWord} disabled={!fit.fits || exporting}>
                <FileText size={16} /> Word
              </PortButton>
            </div>
          ) : undefined
        }
        bodyClassName={selectedAssets.length ? 'bg-muted/40 print:bg-white print:p-0' : undefined}
      >
        {selectedAssets.length === 0 ? (
          <div className="print:hidden">
            <EmptyState
              title="No assets selected"
              description="Select assets above, set card width/height and cards per row, then print or export."
            />
          </div>
        ) : !fit.fits ? (
          <div className="print:hidden">
            <EmptyState
              title="Card does not fit the page"
              description={fit.reason || 'Reduce card size or page margins.'}
            />
          </div>
        ) : (
          <>
            <div
              className="asset-id-sheet mx-auto justify-items-start"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${fit.cardsPerRow}, ${layout.cardWidthMm}mm)`,
                gap: `${layout.gapMm}mm`,
                padding: `${layout.marginMm}mm`,
                width: `${PAGE_PRESETS[layout.page].widthMm}mm`,
                maxWidth: '100%',
                background: '#1a1a1a',
              }}
            >
              {selectedAssets.map((asset, index) => (
                <React.Fragment key={asset.id}>
                  <AssetIdCard
                    asset={asset}
                    brand={brand}
                    widthMm={layout.cardWidthMm}
                    heightMm={layout.cardHeightMm}
                  />
                  {fit.cardsPerPage > 0 &&
                  (index + 1) % fit.cardsPerPage === 0 &&
                  index + 1 < selectedAssets.length ? (
                    <div
                      className="col-span-full my-2 flex items-center gap-3 print:hidden"
                      style={{ gridColumn: '1 / -1' }}
                    >
                      <div className="h-px flex-1 border-t border-dashed border-white/40" />
                      <span className="text-[10px] uppercase tracking-wider text-white/60">
                        Cut / next page
                      </span>
                      <div className="h-px flex-1 border-t border-dashed border-white/40" />
                    </div>
                  ) : null}
                </React.Fragment>
              ))}
            </div>
            <p className="mt-3 text-center text-xs text-muted-foreground print:hidden">
              Illustrative layout — dashed line marks page / cut breaks. Export PDF or Word to keep this size.
            </p>
          </>
        )}
      </SectionPanel>

      <style>{`
        @media print {
          @page {
            size: ${PAGE_PRESETS[layout.page].widthMm}mm ${PAGE_PRESETS[layout.page].heightMm}mm;
            margin: ${layout.marginMm}mm;
          }
          body { background: #fff !important; }
          .asset-id-sheet {
            padding: 0 !important;
            width: auto !important;
            max-width: none !important;
            background: transparent !important;
          }
          .asset-id-card { box-shadow: none !important; }
        }
      `}</style>
    </div>
  );
}
