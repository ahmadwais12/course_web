-- Adds a human-readable description to roles (shown in /users/roles table + create dialog).

ALTER TABLE public.roles
  ADD COLUMN IF NOT EXISTS description text;

NOTIFY pgrst, 'reload schema';
