import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Customers and Sponsors",
  "Review sponsor, corporate, and other debtor invoices and statements.",
  "/finance/customers"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
