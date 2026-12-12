-- Server checked session controls for Supabase authenticated users.
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS force_logout_at timestamptz,
  ADD COLUMN IF NOT EXISTS require_reauth boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS require_reauth_at timestamptz;

CREATE INDEX IF NOT EXISTS users_force_logout_at_idx
  ON public.users (force_logout_at)
  WHERE force_logout_at IS NOT NULL;
