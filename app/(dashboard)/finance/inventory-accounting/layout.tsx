import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Inventory Accounting",
  "Post inventory purchases, cost of goods sold, and stock adjustments.",
  "/finance/inventory-accounting"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
