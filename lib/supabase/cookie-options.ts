import type { CookieOptions } from '@supabase/ssr';

/** Keep the auth cookies until the user signs out. Matches the Supabase SSR default lifetime. */
export const AUTH_COOKIE_MAX_AGE = 400 * 24 * 60 * 60;

export const AUTH_COOKIE_OPTIONS: CookieOptions = {
  path: '/',
  sameSite: 'lax',
  httpOnly: false,
  maxAge: AUTH_COOKIE_MAX_AGE,
  secure: process.env.NODE_ENV === 'production',
};
