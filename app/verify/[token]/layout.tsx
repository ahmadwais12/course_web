import type { Metadata } from 'next';
import { privateAppPageMetadata } from '@/lib/seo';

type Props = {
  params: Promise<{ token: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  return privateAppPageMetadata(
    'Verify ID Card',
    'Public verification page for a Pouyan ID card QR code.',
    `/verify/${token}`
  );
}

export default function VerifyLayout({ children }: Props) {
  return children;
}
