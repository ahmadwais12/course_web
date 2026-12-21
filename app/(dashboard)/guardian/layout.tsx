import type { Metadata } from 'next';
import PortalShell from '@/components/portal/PortalShell';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Guardian Portal',
  'Guardian self-service portal: linked children, attendance, results, fees, and school announcements.',
  '/guardian'
);

export default function GuardianPortalLayout({ children }: { children: React.ReactNode }) {
  return <PortalShell portal="guardian">{children}</PortalShell>;
}
