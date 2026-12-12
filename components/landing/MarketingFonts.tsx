'use client';

import { Outfit, Figtree } from 'next/font/google';

export const marketingDisplay = Outfit({
  subsets: ['latin'],
  variable: '--font-marketing-display',
  weight: ['500', '600', '700', '800'],
});

export const marketingBody = Figtree({
  subsets: ['latin'],
  variable: '--font-marketing-body',
  weight: ['400', '500', '600', '700'],
});

export const marketingFontClass = `${marketingDisplay.variable} ${marketingBody.variable}`;
