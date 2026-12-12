import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Session Management',
  'Set how often institute users must sign in again to verify their identity.',
  '/system/session-management'
);

export default function SessionManagementLayout({ children }: { children: React.ReactNode }) {
  return children;
}
