import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Features',
  description:
    'Attendance, finance, academic records, staff management, guardian portals, and role-based security — the core of the Pouyan EMIS.',
  path: '/features',
  keywords: ['Pouyan features', 'EMIS features', 'school management features'],
});

export default function FeaturesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
