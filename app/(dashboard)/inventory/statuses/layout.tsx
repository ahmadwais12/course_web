import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Inventory Statuses',
  'Review fixed asset, project, stock item, and procurement statuses in one place.',
  '/inventory/statuses'
);

export default function InventoryStatusesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
