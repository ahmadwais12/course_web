import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Download',
  description:
    'Download Pouyan clients — website access, mobile app, and desktop EXE for Windows.',
  path: '/download',
  keywords: ['Pouyan', 'download', 'desktop EXE', 'mobile app'],
});

export default function DownloadLayout({ children }: { children: React.ReactNode }) {
  return children;
}
