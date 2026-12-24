import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Financial Account Mapping",
  "Configure debit and credit accounts for every finance transaction type.",
  "/finance/mappings"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
