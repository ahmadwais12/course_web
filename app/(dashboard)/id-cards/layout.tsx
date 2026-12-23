import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

export const metadata: Metadata = privateAppPageMetadata(
  'ID Cards',
  'Issue and print landscape, portrait, tall, and pillar ID cards with QR verification for students, teachers, employees, guardians, and users.',
  '/id-cards'
);

export default function PageSeoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
