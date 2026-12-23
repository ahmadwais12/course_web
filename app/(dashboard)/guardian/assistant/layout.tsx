import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'Guardian Assistant',
  'Ask the Pouyan AI Assistant about linked children, attendance, results, fees, and how to use the guardian portal.',
  '/guardian/assistant'
);

export default function GuardianAssistantSeoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
