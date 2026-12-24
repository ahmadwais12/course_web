-- User Manual and System Docs are restricted to CEO and Super Admin.

INSERT INTO public.permissions (name, guard_name)
SELECT perm.name, 'web'
FROM (
  VALUES
    ('user_manual.view'),
    ('user_manual.create'),
    ('user_manual.edit'),
    ('user_manual.delete'),
    ('system_docs.view'),
    ('system_docs.create'),
    ('system_docs.edit'),
    ('system_docs.delete')
) AS perm(name)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.permissions existing
  WHERE existing.name = perm.name
    AND existing.guard_name = 'web'
);

INSERT INTO public.role_has_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p
  ON p.guard_name = 'web'
 AND p.name IN (
   'user_manual.view',
   'user_manual.create',
   'user_manual.edit',
   'user_manual.delete',
   'system_docs.view',
   'system_docs.create',
   'system_docs.edit',
   'system_docs.delete'
 )
WHERE r.guard_name = 'web'
  AND r.slug IN ('ceo', 'super_admin')
  AND r.deleted_at IS NULL
ON CONFLICT DO NOTHING;
