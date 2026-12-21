import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';
import { GuardianResultsScreen } from '@/components/portal/guardian/GuardianScreens';

export const metadata: Metadata = privateAppPageMetadata(
  'Children Results',
  'Assessment results and grade averages for the children linked to your guardian account.',
  '/guardian/results'
);

export default function GuardianResultsPage() {
  return <GuardianResultsScreen />;
}
