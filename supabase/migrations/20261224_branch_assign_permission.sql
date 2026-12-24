-- Optional branch assignment on create forms.
-- Visible to CEO, Super Admin, and Business Admin only.

INSERT INTO public.permissions (name, guard_name)
SELECT perm.name, 'web'
FROM (
  VALUES
    ('branch_assign.view'),
    ('branch_assign.create'),
    ('branch_assign.edit'),
    ('branch_assign.delete')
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
   'branch_assign.view',
   'branch_assign.create',
   'branch_assign.edit',
   'branch_assign.delete'
 )
WHERE r.guard_name = 'web'
  AND r.slug IN ('ceo', 'super_admin', 'business_admin')
  AND r.deleted_at IS NULL
ON CONFLICT DO NOTHING;
