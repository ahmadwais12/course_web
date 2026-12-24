import { PAGE_GUIDES } from './page-catalog';
import { FINANCE_PAGE_GUIDES } from './page-catalog-finance';
import { INVENTORY_PAGE_GUIDES } from './page-catalog-inventory';
import { OPS_PAGE_GUIDES } from './page-catalog-ops';
import { PORTAL_PAGE_GUIDES } from './page-catalog-portals';
import { enrichPageGuide } from './page-explain';
import type { PageGuide } from './types';

export type { DocSection, LText, PageGuide } from './types';
export { t } from './types';
export { USER_MANUAL_SECTIONS } from './manual';
export { SYSTEM_DOC_SECTIONS } from './system-docs';

function uniqueByHref(guides: PageGuide[]) {
  const seen = new Set<string>();
  return guides.filter((guide) => {
    if (seen.has(guide.href)) return false;
    seen.add(guide.href);
    return true;
  });
}

export const ALL_PAGE_GUIDES: PageGuide[] = uniqueByHref([
  ...PAGE_GUIDES,
  ...FINANCE_PAGE_GUIDES,
  ...OPS_PAGE_GUIDES,
  ...INVENTORY_PAGE_GUIDES,
  ...PORTAL_PAGE_GUIDES,
]).map(enrichPageGuide);
