-- People ID cards: issued cards + saved templates.
-- Verification can also use signed tokens when these tables are not applied yet.

CREATE TABLE IF NOT EXISTS public.id_card_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Professional Blue',
  category text NOT NULL DEFAULT 'all',
  is_default boolean NOT NULL DEFAULT true,
  design jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_id_card_templates_tenant
  ON public.id_card_templates (tenant_id);

CREATE TABLE IF NOT EXISTS public.issued_id_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE SET NULL,
  source_table text NOT NULL CHECK (source_table = ANY (ARRAY['students'::text, 'teachers'::text, 'staff'::text, 'parents'::text, 'users'::text])),
  source_id uuid NOT NULL,
  category text NOT NULL CHECK (category = ANY (ARRAY['student'::text, 'teacher'::text, 'employee'::text, 'guardian'::text, 'user'::text])),
  card_number text NOT NULL,
  verify_token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'active' CHECK (status = ANY (ARRAY['active'::text, 'inactive'::text, 'revoked'::text, 'expired'::text])),
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  expiry_date date,
  issued_by uuid REFERENCES public.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT issued_id_cards_source_unique UNIQUE (source_table, source_id)
);

CREATE INDEX IF NOT EXISTS idx_issued_id_cards_tenant
  ON public.issued_id_cards (tenant_id);
CREATE INDEX IF NOT EXISTS idx_issued_id_cards_token
  ON public.issued_id_cards (verify_token);

ALTER TABLE public.id_card_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issued_id_cards ENABLE ROW LEVEL SECURITY;

INSERT INTO public.permissions (name, guard_name)
SELECT p, 'web'
FROM unnest(ARRAY[
  'id_cards.create',
  'id_cards.edit',
  'id_cards.delete',
  'id_cards.view'
]) AS p
ON CONFLICT (name, guard_name) DO NOTHING;

INSERT INTO public.role_has_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.guard_name = 'web' AND p.name LIKE 'id_cards.%'
WHERE r.guard_name = 'web'
  AND r.slug IN ('ceo', 'super_admin', 'admin')
ON CONFLICT DO NOTHING;
