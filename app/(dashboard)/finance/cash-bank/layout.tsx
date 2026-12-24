import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Cash and Bank Management",
  "Manage AFN and USD cash and bank accounts, deposits, and withdrawals.",
  "/finance/cash-bank"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
