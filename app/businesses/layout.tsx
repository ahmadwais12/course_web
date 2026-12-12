import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Businesses',
  description:
    'Every institute, academy, and training center publishing on DreamFlow — open a public institute page or sign in to manage it.',
  path: '/businesses',
  keywords: ['DreamFlow businesses', 'institutes', 'academies', 'public institute pages'],
});

export default function BusinessesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
