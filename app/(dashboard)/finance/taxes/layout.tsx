import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Taxes and Compliance",
  "Configure tenant tax rates without hardcoding a percentage.",
  "/finance/taxes"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
