import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Refunds and Discounts",
  "Record student refunds and keep them linked to original invoices and payments.",
  "/finance/refunds"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
