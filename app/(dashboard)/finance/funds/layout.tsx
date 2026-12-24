import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Donations, Grants and Funds",
  "Track unrestricted donations and restricted Zakat, Waqf, and scholarship funds.",
  "/finance/funds"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
