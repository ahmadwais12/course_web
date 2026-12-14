'use client';

import React, { useMemo } from 'react';
import { useTheme } from '@/context/ThemeContext';
import {
  APP_NAME,
  LOGO_INCLUDES_WORDMARK,
  getLocalLogoPath,
} from '@/lib/branding';
import { cn } from '@/lib/utils';

type BrandLogoProps = {
  /** Height in px. Width follows the Pouyan lockup aspect (~3.5:1). */
  size?: number;
  showName?: boolean;
  className?: string;
  nameClassName?: string;
  /** Force square crop area (icon-style). Default is wide lockup. */
  square?: boolean;
  /** Pin the logo palette when the surrounding surface has a fixed theme. */
  themeOverride?: 'light' | 'dark';
};

/** Pouyan logo lockup from /public/logo. */
export default function BrandLogo({
  size = 140,
  showName = true,
  className,
  nameClassName,
  square = false,
  themeOverride,
}: BrandLogoProps) {
  const { resolvedTheme } = useTheme();
  const mode = themeOverride ?? (resolvedTheme === 'dark' ? 'dark' : 'light');

  const src = useMemo(() => getLocalLogoPath(mode), [mode]);

  const width = square ? size : Math.round(size * 3.5);
  const showText = showName && !LOGO_INCLUDES_WORDMARK;

  return (
    <div
      className={cn(
        showText ? 'flex flex-col items-center gap-2' : 'flex items-center',
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${APP_NAME} logo`}
        width={width}
        height={size}
        className="object-contain object-left"
        style={{ width, height: size, maxWidth: '100%' }}
      />
      {showText && (
        <h1
          className={cn(
            'text-3xl font-black tracking-tight text-foreground',
            nameClassName
          )}
        >
          {APP_NAME}
        </h1>
      )}
      {showName && LOGO_INCLUDES_WORDMARK && (
        <span className="sr-only">{APP_NAME}</span>
      )}
    </div>
  );
}
