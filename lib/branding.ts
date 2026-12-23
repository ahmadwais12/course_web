import { createClient } from '@/lib/supabase/client';

/** Product / system display name. */
export const APP_NAME = 'Pouyan Education';

/**
 * Full horizontal lockup (icon + wordmark). Prefer this in headers and splash.
 * Aspect is roughly 3.5:1 — BrandLogo sizes by height.
 */
export const LOGO_INCLUDES_WORDMARK = true;

/** Local logo assets under /public/logo. */
export const LOCAL_LOGO = {
  light: '/logo/pouyan-logo.png',
  dark: '/logo/pouyan-logo-dark.png',
} as const;

/** Square icon mark for splash and compact UI. Files live in /public/logo. */
export const LOCAL_ICON = {
  light: '/logo/pouyan-icon.png',
  dark: '/logo/pouyan-icon.png',
  favicon: '/logo/pouyan-icon-32.png',
} as const;

/**
 * Supabase Storage branding paths (`branding` bucket).
 * Upload the Pouyan lockup there to override local assets in production.
 */
export const SUPABASE_LOGO_PATHS = {
  light: 'logos/pouyan-logo.png',
  dark: 'logos/pouyan-logo-dark.png',
} as const;

/** Build a public logo URL from the Supabase `branding` bucket. */
export function getSupabaseLogoUrl(mode: 'light' | 'dark' = 'light'): string {
  const supabase = createClient();
  const path = SUPABASE_LOGO_PATHS[mode];
  const { data } = supabase.storage.from('branding').getPublicUrl(path);
  return data.publicUrl;
}

export function getLocalLogoPath(mode: 'light' | 'dark' = 'light'): string {
  return LOCAL_LOGO[mode];
}

export type SocialPlatform = 'github' | 'linkedin' | 'youtube' | 'discord';

/** Public social profiles; override per deployment with NEXT_PUBLIC_SOCIAL_* env vars. */
export const SOCIAL_LINKS: { platform: SocialPlatform; label: string; href: string }[] = [
  {
    platform: 'github',
    label: 'GitHub',
    href: process.env.NEXT_PUBLIC_SOCIAL_GITHUB || 'https://github.com',
  },
  {
    platform: 'linkedin',
    label: 'LinkedIn',
    href: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || 'https://www.linkedin.com',
  },
  {
    platform: 'youtube',
    label: 'YouTube',
    href: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || 'https://www.youtube.com',
  },
  {
    platform: 'discord',
    label: 'Discord',
    href: process.env.NEXT_PUBLIC_SOCIAL_DISCORD || 'https://discord.com',
  },
];
