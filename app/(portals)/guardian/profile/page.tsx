import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';
import { GuardianProfileScreen } from '@/components/portal/guardian/GuardianScreens';

export const metadata: Metadata = privateAppPageMetadata(
  'Guardian Profile',
  'Guardian account details, contact information, and linked children.',
  '/guardian/profile'
);

export default function GuardianProfilePage() {
  return <GuardianProfileScreen />;
}
