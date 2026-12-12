import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';
import { GuardianAttendanceScreen } from '@/components/portal/guardian/GuardianScreens';

export const metadata: Metadata = privateAppPageMetadata(
  'Children Attendance',
  'Daily and monthly attendance records for the children linked to your guardian account.',
  '/guardian/attendance'
);

export default function GuardianAttendancePage() {
  return <GuardianAttendanceScreen />;
}
