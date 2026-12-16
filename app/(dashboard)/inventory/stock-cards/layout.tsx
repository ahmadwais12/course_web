import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Stock Cards',
  'Printable logistic stock cards with running balance, branded for system or business.',
  '/inventory/stock-cards'
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
