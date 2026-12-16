import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Asset ID Cards',
  'Print and export Asset Identification cards with QR codes, adjustable size, and cards per page.',
  '/inventory/asset-id-cards'
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
