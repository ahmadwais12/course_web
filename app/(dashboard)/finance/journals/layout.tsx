import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Journal Entries",
  "Create, review, and reverse balanced double-entry journals.",
  "/finance/journals"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
