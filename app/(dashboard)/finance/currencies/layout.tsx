import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Currency Management",
  "Configure tenant currencies, display precision, and the institution base currency.",
  "/finance/currencies"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
