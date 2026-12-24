import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Fixed Assets and Depreciation",
  "Maintain the finance asset register and post depreciation.",
  "/finance/fixed-assets"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
