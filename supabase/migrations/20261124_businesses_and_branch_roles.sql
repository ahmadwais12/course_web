-- Separate businesses registry (central + branch rows).
-- Central business → Admin role. Branch → Branch Admin role (from public.roles).
-- Still linked to tenants for scoping. Safe to re-run.

-- ---------------------------------------------------------------------------
-- Ensure Admin + Branch Admin roles exist
-- ---------------------------------------------------------------------------

INSERT INTO public.roles (name, slug, guard_name)
SELECT r.name, r.slug, 'web'
FROM (VALUES
  ('Admin', 'admin'),
  ('Branch Admin', 'branch_admin')
) AS r(name, slug)
WHERE NOT EXISTS (
  SELECT 1 FROM public.roles x
  WHERE x.slug = r.slug AND x.guard_name = 'web' AND x.deleted_at IS NULL
);

-- Allow users.role = branch_admin (if CHECK exists)
DO $$
DECLARE
  con_name text;
BEGIN
  SELECT c.conname INTO con_name
  FROM pg_constraint c
  JOIN pg_class t ON t.oid = c.conrelid
  JOIN pg_namespace n ON n.oid = t.relnamespace
  WHERE n.nspname = 'public'
    AND t.relname = 'users'
    AND c.contype = 'c'
    AND pg_get_constraintdef(c.oid) ILIKE '%branch_manager%';

  IF con_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.users DROP CONSTRAINT %I', con_name);
    ALTER TABLE public.users
      ADD CONSTRAINT users_role_check CHECK (
        role = ANY (ARRAY[
          'ceo'::text, 'super_admin'::text, 'admin'::text, 'branch_admin'::text,
          'branch_manager'::text, 'teacher'::text, 'student'::text, 'guardian'::text,
          'staff'::text, 'academic_support'::text, 'accountant'::text, 'cashier'::text,
          'librarian'::text, 'receptionist'::text, 'hr_manager'::text,
          'inventory_manager'::text, 'it_support'::text, 'maintenance'::text,
          'event_manager'::text, 'complaint_manager'::text
        ])
      );
  END IF;
EXCEPTION WHEN others THEN
  RAISE NOTICE 'users.role CHECK not updated: %', SQLERRM;
END $$;

-- ---------------------------------------------------------------------------
-- businesses (central + branch organizations) — separate from tenants
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL UNIQUE REFERENCES public.tenants(id) ON DELETE CASCADE,
  parent_business_id uuid REFERENCES public.businesses(id) ON DELETE CASCADE,
  parent_tenant_id uuid REFERENCES public.tenants(id),
  organization_type text NOT NULL DEFAULT 'central'
    CHECK (organization_type = ANY (ARRAY['central'::text, 'branch'::text])),
  name text NOT NULL,
  slug text NOT NULL,
  tenant_code text,
  description text,
  bio text,
  tagline text,
  website text,
  address text,
  city text,
  country text,
  phone text,
  email text,
  plan text,
  logo_url text,
  cover_url text,
  business_type_id uuid,
  business_type_name text,
  business_type_slug text,
  services text[] DEFAULT '{}'::text[],
  working_hours jsonb DEFAULT '{}'::jsonb,
  settings jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status = ANY (ARRAY['pending'::text, 'active'::text, 'inactive'::text])),
  is_active boolean DEFAULT false,
  -- Admin for central, Branch Admin for branches (from public.roles)
  role_id uuid REFERENCES public.roles(id),
  manager_id uuid REFERENCES public.users(id),
  created_by uuid REFERENCES public.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  deleted_by uuid REFERENCES public.users(id),
  CONSTRAINT businesses_parent_consistency CHECK (
    (organization_type = 'central' AND parent_business_id IS NULL AND parent_tenant_id IS NULL)
    OR (organization_type = 'branch' AND parent_tenant_id IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS businesses_slug_unique
  ON public.businesses (slug)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS businesses_role_id_idx ON public.businesses (role_id);
CREATE INDEX IF NOT EXISTS businesses_status_idx ON public.businesses (status);
CREATE INDEX IF NOT EXISTS businesses_org_type_idx ON public.businesses (organization_type);
CREATE INDEX IF NOT EXISTS businesses_parent_business_id_idx ON public.businesses (parent_business_id);
CREATE INDEX IF NOT EXISTS businesses_parent_tenant_id_idx ON public.businesses (parent_tenant_id);

-- Auto-assign Admin / Branch Admin from roles when role_id is null
CREATE OR REPLACE FUNCTION public.businesses_set_org_role()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.role_id IS NULL THEN
    IF NEW.organization_type = 'branch' THEN
      SELECT id INTO NEW.role_id
      FROM public.roles
      WHERE slug = 'branch_admin' AND guard_name = 'web' AND deleted_at IS NULL
      LIMIT 1;
    ELSE
      SELECT id INTO NEW.role_id
      FROM public.roles
      WHERE slug = 'admin' AND guard_name = 'web' AND deleted_at IS NULL
      LIMIT 1;
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_businesses_org_role ON public.businesses;
CREATE TRIGGER trg_businesses_org_role
  BEFORE INSERT OR UPDATE ON public.businesses
  FOR EACH ROW EXECUTE FUNCTION public.businesses_set_org_role();

-- ---------------------------------------------------------------------------
-- Backfill from existing central / branch tenants
-- ---------------------------------------------------------------------------

INSERT INTO public.businesses (
  tenant_id, parent_business_id, parent_tenant_id, organization_type,
  name, slug, tenant_code, description, website, address, phone, email,
  plan, logo_url, settings, status, is_active, role_id, created_at
)
SELECT
  t.id,
  NULL,
  NULL,
  'central',
  t.name,
  t.slug,
  t.tenant_code,
  t.description,
  t.website,
  t.address,
  t.phone,
  t.email,
  t.plan,
  t.logo_url,
  coalesce(t.settings, '{}'::jsonb),
  CASE
    WHEN coalesce(t.settings->>'status', '') IN ('pending', 'active', 'inactive')
      THEN t.settings->>'status'
    WHEN coalesce(t.is_active, true) THEN 'active'
    ELSE 'inactive'
  END,
  coalesce(t.is_active, false),
  (SELECT id FROM public.roles WHERE slug = 'admin' AND guard_name = 'web' AND deleted_at IS NULL LIMIT 1),
  coalesce(t.created_at, now())
FROM public.tenants t
WHERE t.organization_type = 'central'
  AND NOT EXISTS (SELECT 1 FROM public.businesses b WHERE b.tenant_id = t.id);

INSERT INTO public.businesses (
  tenant_id, parent_business_id, parent_tenant_id, organization_type,
  name, slug, tenant_code, description, website, address, phone, email,
  plan, logo_url, settings, status, is_active, role_id, created_at
)
SELECT
  t.id,
  b.id,
  t.parent_tenant_id,
  'branch',
  t.name,
  t.slug,
  t.tenant_code,
  t.description,
  t.website,
  t.address,
  t.phone,
  t.email,
  t.plan,
  t.logo_url,
  coalesce(t.settings, '{}'::jsonb),
  CASE
    WHEN coalesce(t.settings->>'status', '') IN ('pending', 'active', 'inactive')
      THEN t.settings->>'status'
    WHEN coalesce(t.is_active, true) THEN 'active'
    ELSE 'inactive'
  END,
  coalesce(t.is_active, true),
  (SELECT id FROM public.roles WHERE slug = 'branch_admin' AND guard_name = 'web' AND deleted_at IS NULL LIMIT 1),
  coalesce(t.created_at, now())
FROM public.tenants t
JOIN public.businesses b ON b.tenant_id = t.parent_tenant_id AND b.organization_type = 'central'
WHERE t.organization_type = 'branch'
  AND NOT EXISTS (SELECT 1 FROM public.businesses bb WHERE bb.tenant_id = t.id);

-- RLS: authenticated read; admins write (service role bypasses RLS)
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS businesses_select_authenticated ON public.businesses;
CREATE POLICY businesses_select_authenticated ON public.businesses
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS businesses_write_admins ON public.businesses;
CREATE POLICY businesses_write_admins ON public.businesses
  FOR ALL TO authenticated
  USING (public.rbac_is_admin())
  WITH CHECK (public.rbac_is_admin());

NOTIFY pgrst, 'reload schema';
