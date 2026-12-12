import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Pricing',
  description:
    'DreamFlow billing plans with real prices, limits, and features — choose the plan that matches your institute.',
  path: '/pricing',
  keywords: ['DreamFlow pricing', 'EMIS pricing', 'school software plans'],
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
