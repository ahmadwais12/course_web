import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Bank Reconciliation",
  "Match statement balances to posted bank ledger activity.",
  "/finance/bank-reconciliation"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
