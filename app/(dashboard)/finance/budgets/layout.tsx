import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  "Budgets and Forecasting",
  "Create annual and monthly budgets against posting accounts.",
  "/finance/budgets"
);

export default function PageSeoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
