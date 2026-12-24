import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Invoices and Credit Notes",
  "Issue student invoices, track status, currency, and outstanding balances.",
  "/finance/invoices"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
