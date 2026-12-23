import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Student Assistant',
  'Ask the Pouyan AI Assistant about your attendance, results, fees, and how to use the student portal.',
  '/student/assistant'
);

export default function StudentAssistantSeoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
