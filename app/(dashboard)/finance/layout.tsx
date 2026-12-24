import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Finance Dashboard",
  "Live institutional revenue, expenses, cash, receivables, and recent journals.",
  "/finance"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
