import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';
import { GuardianDashboardScreen } from '@/components/portal/guardian/GuardianScreens';

export const metadata: Metadata = privateAppPageMetadata(
  'Guardian Dashboard',
  'Guardian dashboard with linked children, attendance, average grades, fee balances, and school announcements.',
  '/guardian'
);

export default function GuardianDashboardPage() {
  return <GuardianDashboardScreen />;
}
