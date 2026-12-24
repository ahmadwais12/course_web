import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Accounts Payable",
  "Review supplier and operating payables, due dates, and outstanding bills.",
  "/finance/payables"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
