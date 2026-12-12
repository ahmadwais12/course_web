import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';
import { GuardianAnnouncementsScreen } from '@/components/portal/guardian/GuardianScreens';

export const metadata: Metadata = privateAppPageMetadata(
  'Guardian Announcements',
  'School announcements published for guardians and parents.',
  '/guardian/announcements'
);

export default function GuardianAnnouncementsPage() {
  return <GuardianAnnouncementsScreen />;
}
