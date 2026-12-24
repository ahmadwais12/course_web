import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Suppliers and Purchases",
  "Post inventory and supplier purchases into accounts payable.",
  "/finance/purchases"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
