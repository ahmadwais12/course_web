import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Cost Centers and Departments",
  "Maintain financial dimensions for departments, programs, and branches.",
  "/finance/cost-centers"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
