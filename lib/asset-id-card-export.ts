import type { AssetIdCardData } from '@/lib/asset-id-card';
import type { AssetIdCardLayout } from '@/lib/asset-id-card';
import { computeAssetIdCardFit, PAGE_PRESETS } from '@/lib/asset-id-card';
import type { StockCardBrand } from '@/lib/stock-card-branding';

function esc(value: string) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cardHtml(
  asset: AssetIdCardData,
  brand: StockCardBrand,
  layout: AssetIdCardLayout,
  origin: string
) {
  const tag = asset.tag_number || asset.id;
  const qr = `${origin}/api/inventory/qr-image?code=${encodeURIComponent(tag)}&width=280`;
  const logo = brand.logoUrl.startsWith('http')
    ? brand.logoUrl
    : `${origin}${brand.logoUrl.startsWith('/') ? '' : '/'}${brand.logoUrl}`;

  return `
  <div class="card" style="width:${layout.cardWidthMm}mm;height:${layout.cardHeightMm}mm;">
    <div class="head">
      <div class="brand">
        <img src="${esc(logo)}" alt="" />
        <span>${esc(brand.name)}</span>
      </div>
      <div class="title">ASSET IDENTIFICATION</div>
    </div>
    <div class="body">
      <div class="qr-col">
        <div class="qr-box"><img src="${esc(qr)}" alt="QR" /></div>
        <div class="tag">TAG NO: ${esc(tag)}</div>
      </div>
      <div class="meta">
        <div><b>Asset Name:</b> ${esc(asset.asset_name)}</div>
        <div><b>Asset Category:</b> ${esc(asset.category_name || '—')}</div>
        <div><b>Serial Number:</b> ${esc(asset.serial_number || '—')}</div>
        <div><b>Department:</b> ${esc(asset.department || '—')}</div>
        <div><b>Assigned To:</b> ${esc(asset.holder_name || '—')}</div>
        <div><b>Location:</b> ${esc(asset.location || '—')}</div>
      </div>
    </div>
    <div class="foot">Scan QR Code to View Asset Details</div>
  </div>`;
}

function documentCss(layout: AssetIdCardLayout) {
  const page = PAGE_PRESETS[layout.page];
  const fit = computeAssetIdCardFit(layout);
  return `
  @page { size: ${page.widthMm}mm ${page.heightMm}mm; margin: ${layout.marginMm}mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Arial, Helvetica, sans-serif;
    background: #fff;
    color: #111;
  }
  .sheet {
    display: grid;
    grid-template-columns: repeat(${Math.max(1, fit.cardsPerRow)}, ${layout.cardWidthMm}mm);
    gap: ${layout.gapMm}mm;
    justify-content: start;
    align-content: start;
  }
  .card {
    background: #2f2f2f;
    color: #fff;
    border-radius: 8px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    page-break-inside: avoid;
  }
  .head {
    height: 14%;
    min-height: 9mm;
    background: #3a3a3a;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2mm;
    padding: 0 3mm;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .brand { display: flex; align-items: center; gap: 2mm; min-width: 0; }
  .brand img { height: 6.5mm; max-width: 28mm; object-fit: contain; filter: brightness(0) invert(1); }
  .brand span { font-size: 2.4mm; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title { font-size: 2.6mm; font-weight: 800; letter-spacing: 0.14em; white-space: nowrap; }
  .body { flex: 1; display: grid; grid-template-columns: 0.95fr 1.35fr; gap: 2mm; padding: 2mm 3mm; min-height: 0; }
  .qr-col { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5mm; }
  .qr-box { width: 88%; aspect-ratio: 1 / 1; background: #fff; border-radius: 4px; padding: 1.2mm; display: flex; align-items: center; justify-content: center; }
  .qr-box img { width: 100%; height: 100%; object-fit: contain; }
  .tag { font-size: 2.5mm; font-weight: 800; letter-spacing: 0.08em; text-align: center; }
  .meta { display: flex; flex-direction: column; justify-content: center; gap: 1.1mm; font-size: 2.55mm; line-height: 1.25; }
  .meta b { font-weight: 800; }
  .foot {
    height: 11%;
    min-height: 7mm;
    border-top: 1px solid rgba(255,255,255,0.18);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2.2mm;
    text-align: center;
    color: rgba(255,255,255,0.9);
  }
  .cut {
    margin-top: 4mm;
    text-align: center;
    color: #666;
    font-size: 3mm;
    border-top: 1px dashed #999;
    padding-top: 2mm;
  }
`;
}

/** Build printable HTML used for Word (.doc) download and PDF print window. */
export function buildAssetIdCardsHtml(options: {
  assets: AssetIdCardData[];
  brand: StockCardBrand;
  layout: AssetIdCardLayout;
  origin: string;
  title?: string;
}) {
  const { assets, brand, layout, origin, title = 'Asset Identification Cards' } = options;
  const body = assets.map((asset) => cardHtml(asset, brand, layout, origin)).join('\n');
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <style>${documentCss(layout)}</style>
</head>
<body>
  <div class="sheet">${body}</div>
  <div class="cut">Dashed cut line · print on ${PAGE_PRESETS[layout.page].label} · ${layout.cardWidthMm}×${layout.cardHeightMm} mm</div>
</body>
</html>`;
}

export function downloadAssetIdCardsWord(html: string, filename = 'asset-identification-cards.doc') {
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Open a print window so the user can Save as PDF. */
export function printAssetIdCardsPdf(html: string) {
  const win = window.open('', '_blank', 'noopener,noreferrer,width=1024,height=768');
  if (!win) throw new Error('Pop-up blocked. Allow pop-ups to download PDF.');
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  window.setTimeout(() => {
    win.print();
  }, 400);
}
