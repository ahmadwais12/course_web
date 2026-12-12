import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';
import { GuardianChildrenScreen } from '@/components/portal/guardian/GuardianScreens';

export const metadata: Metadata = privateAppPageMetadata(
  'My Children',
  'Students linked to your guardian account with class, attendance, grade average, and fee balance.',
  '/guardian/children'
);

export default function GuardianChildrenPage() {
  return <GuardianChildrenScreen />;
}
