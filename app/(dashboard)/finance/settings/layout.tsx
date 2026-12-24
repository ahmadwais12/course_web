import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Financial Settings and Audit Trail",
  "Configure posting controls and review the accounting audit log.",
  "/finance/settings"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
