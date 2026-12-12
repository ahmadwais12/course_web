'use client';

import { useRouter } from 'next/navigation';
import { PortButton } from '@/components/ports';

type Props = {
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
};

export default function SignInAction({ className, variant = 'secondary' }: Props) {
  const router = useRouter();
  return (
    <PortButton variant={variant} className={className} onClick={() => router.push('/login')}>
      Sign in
    </PortButton>
  );
}
