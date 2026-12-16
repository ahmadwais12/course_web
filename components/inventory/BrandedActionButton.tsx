'use client';

import React from 'react';
import { PortButton } from '@/components/ports';
import type { StockCardBrand } from '@/lib/stock-card-branding';
import { cn } from '@/lib/utils';

type Props = React.ComponentProps<typeof PortButton> & {
  brand: StockCardBrand;
  label: string;
};

/** PortButton that shows the org/system logo beside the label. */
export default function BrandedActionButton({
  brand,
  label,
  children,
  className,
  ...props
}: Props) {
  return (
    <PortButton {...props} className={cn('gap-2', className)}>
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md border border-black/10 bg-white/90 p-0.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={brand.logoUrl} alt="" className="h-full w-full object-contain" />
      </span>
      <span className="hidden max-w-[8.5rem] truncate text-xs font-medium opacity-75 sm:inline">
        {brand.name}
      </span>
      <span className="font-medium">{label}</span>
      {children}
    </PortButton>
  );
}
