'use client';

import React from 'react';
import type { AssetIdCardData } from '@/lib/asset-id-card';
import type { StockCardBrand } from '@/lib/stock-card-branding';

type Props = {
  asset: AssetIdCardData;
  brand: StockCardBrand;
  widthMm: number;
  heightMm: number;
  qrSizePx?: number;
};

/** Dark Asset Identification card matching the print mockup. */
export default function AssetIdCard({ asset, brand, widthMm, heightMm, qrSizePx = 220 }: Props) {
  const tag = asset.tag_number || asset.id;
  const qrUrl = `/api/inventory/qr-image?code=${encodeURIComponent(tag)}&width=${qrSizePx}`;

  return (
    <article
      className="asset-id-card flex flex-col overflow-hidden rounded-[10px] text-white break-inside-avoid print:rounded-[8px]"
      style={{
        width: `${widthMm}mm`,
        height: `${heightMm}mm`,
        background: '#2f2f2f',
        boxSizing: 'border-box',
      }}
    >
      <header
        className="flex items-center justify-between gap-2 px-3"
        style={{
          height: '14%',
          minHeight: '9mm',
          background: '#3a3a3a',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="flex min-w-0 items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={brand.logoUrl}
            alt={brand.name}
            className="h-[6.5mm] w-auto max-w-[28mm] object-contain brightness-0 invert"
          />
          <span className="truncate text-[2.4mm] font-semibold uppercase tracking-[0.12em] text-white/90">
            {brand.name}
          </span>
        </div>
        <span className="shrink-0 text-[2.6mm] font-bold uppercase tracking-[0.14em] text-white">
          Asset Identification
        </span>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[0.95fr_1.35fr] gap-2 px-3 py-2">
        <div className="flex min-h-0 flex-col items-center justify-center gap-1.5">
          <div className="flex aspect-square w-[88%] max-w-full items-center justify-center rounded-md bg-white p-[1.2mm]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrUrl} alt={`QR ${tag}`} className="h-full w-full object-contain" />
          </div>
          <p className="text-center text-[2.5mm] font-bold uppercase tracking-wide text-white">
            TAG NO: {tag}
          </p>
        </div>

        <dl className="flex min-h-0 flex-col justify-center gap-[1.1mm] overflow-hidden py-0.5 text-[2.55mm] leading-tight">
          <Field label="Asset Name" value={asset.asset_name} />
          <Field label="Asset Category" value={asset.category_name || '—'} />
          <Field label="Serial Number" value={asset.serial_number || '—'} />
          <Field label="Department" value={asset.department || '—'} />
          <Field label="Assigned To" value={asset.holder_name || '—'} />
          <Field label="Location" value={asset.location || '—'} />
        </dl>
      </div>

      <footer
        className="flex items-center justify-center px-3 text-center text-[2.2mm] text-white/85"
        style={{
          height: '11%',
          minHeight: '7mm',
          borderTop: '1px solid rgba(255,255,255,0.18)',
        }}
      >
        Scan QR Code to View Asset Details
      </footer>
    </article>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="inline font-bold text-white">{label}: </dt>
      <dd className="inline text-white/95">{value || '—'}</dd>
    </div>
  );
}
