import fs from 'fs';

const src = fs.readFileSync('lib/permission-modules.ts', 'utf8');
const mods = [...src.matchAll(/value: '([a-z0-9_]+)'/g)].map((m) => m[1]);
const actions = ['create', 'edit', 'delete', 'view'];
const names = [];
for (const m of mods) for (const a of actions) names.push(`${m}.${a}`);

const arr = names.map((n) => `  '${n}'`).join(',\n');
const sql = `-- Seed Karwann-style module CRUD permissions (create/edit/delete/view per page)
-- and grant ALL permissions to CEO + Super Admin. Safe to re-run.

INSERT INTO public.permissions (name, guard_name)
SELECT p, 'web'
FROM unnest(ARRAY[
${arr}
]) AS p
ON CONFLICT (name, guard_name) DO NOTHING;

-- Ensure CEO / Super Admin roles exist
INSERT INTO public.roles (name, slug, guard_name)
SELECT r.name, r.slug, 'web'
FROM (VALUES
  ('CEO', 'ceo'),
  ('Super Admin', 'super_admin')
) AS r(name, slug)
WHERE NOT EXISTS (
  SELECT 1 FROM public.roles x WHERE x.slug = r.slug AND x.guard_name = 'web'
);

-- Grant every permission (including legacy Title Case) to CEO + Super Admin
INSERT INTO public.role_has_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.slug IN ('ceo', 'super_admin')
  AND r.guard_name = 'web'
  AND p.guard_name = 'web'
  AND (p.deleted_at IS NULL)
ON CONFLICT DO NOTHING;

NOTIFY pgrst, 'reload schema';
`;

fs.writeFileSync('supabase/migrations/20261123_seed_module_crud_permissions.sql', sql);
console.log(`Wrote migration: ${mods.length} modules, ${names.length} permissions`);
