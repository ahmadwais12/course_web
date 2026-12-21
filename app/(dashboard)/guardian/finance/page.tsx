import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';
import { GuardianFinanceScreen } from '@/components/portal/guardian/GuardianScreens';

export const metadata: Metadata = privateAppPageMetadata(
  'Fees & Invoices',
  'Invoices, payments, and outstanding fee balances for the children linked to your guardian account.',
  '/guardian/finance'
);

export default function GuardianFinancePage() {
  return <GuardianFinanceScreen />;
}
