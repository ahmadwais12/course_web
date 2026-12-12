import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Features',
  description:
    'Attendance, finance, academic records, staff management, guardian portals, and role-based security — the core of the DreamFlow EMIS.',
  path: '/features',
  keywords: ['DreamFlow features', 'EMIS features', 'school management features'],
});

export default function FeaturesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
