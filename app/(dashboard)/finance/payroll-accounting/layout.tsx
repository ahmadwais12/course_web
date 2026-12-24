import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Payroll Accounting",
  "Post salary expense, payables, and salary payments from existing payroll runs.",
  "/finance/payroll-accounting"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
