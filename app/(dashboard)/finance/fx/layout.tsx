import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Foreign Exchange Gain and Loss",
  "Review realized FX journals and post period-end revaluation.",
  "/finance/fx"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
