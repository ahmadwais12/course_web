import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

type Props = {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return privateAppPageMetadata(
    'Student',
    'View student profile, linked guardians, and enrollment history.',
    `/students/${id}`
  );
}

export default function PageSeoLayout({ children }: Props) {
  return children;
}
