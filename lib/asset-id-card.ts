/** Print layout helpers for Asset Identification cards (mm-based). */

export const PAGE_PRESETS = {
  A4: { widthMm: 210, heightMm: 297, label: 'A4' },
  Letter: { widthMm: 215.9, heightMm: 279.4, label: 'Letter' },
} as const;

export type PagePresetKey = keyof typeof PAGE_PRESETS;

export type AssetIdCardLayout = {
  cardWidthMm: number;
  cardHeightMm: number;
  cardsPerRow: number;
  gapMm: number;
  marginMm: number;
  page: PagePresetKey;
};

export type AssetIdCardFit = {
  cardsPerRow: number;
  rowsPerPage: number;
  cardsPerPage: number;
  fits: boolean;
  reason?: string;
  usableWidthMm: number;
  usableHeightMm: number;
};

export const DEFAULT_ASSET_ID_LAYOUT: AssetIdCardLayout = {
  cardWidthMm: 160,
  cardHeightMm: 70,
  cardsPerRow: 1,
  gapMm: 6,
  marginMm: 10,
  page: 'A4',
};

export function clampLayout(input: Partial<AssetIdCardLayout>): AssetIdCardLayout {
  const page = input.page && input.page in PAGE_PRESETS ? input.page : DEFAULT_ASSET_ID_LAYOUT.page;
  return {
    page,
    cardWidthMm: clamp(Number(input.cardWidthMm) || DEFAULT_ASSET_ID_LAYOUT.cardWidthMm, 40, 210),
    cardHeightMm: clamp(Number(input.cardHeightMm) || DEFAULT_ASSET_ID_LAYOUT.cardHeightMm, 30, 297),
    cardsPerRow: Math.round(clamp(Number(input.cardsPerRow) || 1, 1, 4)),
    gapMm: clamp(Number(input.gapMm) || 0, 0, 30),
    marginMm: clamp(Number(input.marginMm) || 0, 0, 40),
  };
}

/** How many cards fit on one page for the chosen size / columns. */
export function computeAssetIdCardFit(layout: AssetIdCardLayout): AssetIdCardFit {
  const page = PAGE_PRESETS[layout.page];
  const usableWidthMm = page.widthMm - layout.marginMm * 2;
  const usableHeightMm = page.heightMm - layout.marginMm * 2;

  if (layout.cardWidthMm > usableWidthMm || layout.cardHeightMm > usableHeightMm) {
    return {
      cardsPerRow: 0,
      rowsPerPage: 0,
      cardsPerPage: 0,
      fits: false,
      reason: 'Card is larger than the printable page area. Reduce width/height or margins.',
      usableWidthMm,
      usableHeightMm,
    };
  }

  const maxByWidth = Math.max(
    1,
    Math.floor((usableWidthMm + layout.gapMm) / (layout.cardWidthMm + layout.gapMm))
  );
  const cardsPerRow = Math.min(layout.cardsPerRow, maxByWidth);
  const rowsPerPage = Math.max(
    1,
    Math.floor((usableHeightMm + layout.gapMm) / (layout.cardHeightMm + layout.gapMm))
  );
  const cardsPerPage = cardsPerRow * rowsPerPage;

  let reason: string | undefined;
  if (cardsPerRow < layout.cardsPerRow) {
    reason = `Only ${cardsPerRow} card(s) fit per row at this width (requested ${layout.cardsPerRow}).`;
  }

  return {
    cardsPerRow,
    rowsPerPage,
    cardsPerPage,
    fits: cardsPerPage > 0,
    reason,
    usableWidthMm,
    usableHeightMm,
  };
}

export type AssetIdCardData = {
  id: string;
  tag_number: string;
  asset_name: string;
  category_name: string;
  serial_number: string;
  department: string;
  holder_name: string;
  location: string;
};

function clamp(n: number, min: number, max: number) {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}
