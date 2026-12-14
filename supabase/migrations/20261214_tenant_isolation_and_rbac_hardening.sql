-- POUYAN security hardening — reviewed draft for staging validation.
-- This migration is intentionally committed to the audit branch only. Do not
-- apply to production until the staging regression matrix passes.
begin;

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.current_user_tenant_id()
returns uuid
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select u.tenant_id
  from public.users as u
  where u.id = (select auth.uid())
    and u.is_active is true
  limit 1;
$$;

create or replace function private.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select exists (
    select 1
    from public.users as u
    where u.id = (select auth.uid())
      and u.role in ('super_admin', 'ceo')
      and u.is_active is true
  );
$$;

create or replace function private.has_tenant_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select exists (
    select 1
    from public.users as u
    where u.id = (select auth.uid())
      and u.is_active is true
      and u.tenant_id is not null
      and u.role = any(allowed_roles)
  );
$$;

create or replace function private.can_access_tenant(target_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog
as $$
  select target_tenant_id is not null
     and (
       private.is_platform_admin()
       or target_tenant_id = private.current_user_tenant_id()
     );
$$;

revoke all on function private.current_user_tenant_id() from public, anon;
revoke all on function private.is_platform_admin() from public, anon;
revoke all on function private.has_tenant_role(text[]) from public, anon;
revoke all on function private.can_access_tenant(uuid) from public, anon;
grant execute on function private.current_user_tenant_id() to authenticated;
grant execute on function private.is_platform_admin() to authenticated;
grant execute on function private.has_tenant_role(text[]) to authenticated;
grant execute on function private.can_access_tenant(uuid) to authenticated;

-- User profiles: replace the authenticated-everyone policy with self,
-- same-tenant administrator, and platform-super-admin access.
drop policy if exists profiles_all_authenticated on public.users;
drop policy if exists users_select_scoped on public.users;
drop policy if exists users_insert_scoped on public.users;
drop policy if exists users_update_scoped on public.users;
drop policy if exists users_delete_scoped on public.users;

create policy users_select_scoped on public.users
for select to authenticated
using (
  id = (select auth.uid())
  or private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and role not in ('super_admin','ceo')
    and private.has_tenant_role(array['admin','hr_manager'])
  )
);

create policy users_insert_scoped on public.users
for insert to authenticated
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
    and role not in ('super_admin','ceo')
  )
);

create policy users_update_scoped on public.users
for update to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and role not in ('super_admin','ceo')
    and private.has_tenant_role(array['admin'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
    and role not in ('super_admin','ceo')
  )
);

create policy users_delete_scoped on public.users
for delete to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and role not in ('super_admin','ceo')
    and private.has_tenant_role(array['admin'])
  )
);

-- Business directory rows contain client contact/location information.
drop policy if exists businesses_select_authenticated on public.businesses;
create policy businesses_select_scoped on public.businesses
for select to authenticated
using (private.can_access_tenant(tenant_id));

-- Student records: remove global admin predicate and tenant-wide ALL policy.
drop policy if exists "Admins can manage students" on public.students;
drop policy if exists students_tenant_isolation on public.students;
drop policy if exists students_select_tenant on public.students;
drop policy if exists students_manage_tenant on public.students;

create policy students_select_tenant on public.students
for select to authenticated
using (
  (
    private.can_access_tenant(tenant_id)
    and private.has_tenant_role(array['admin','academic_support','teacher','receptionist'])
  )
  or profile_id = (select auth.uid())
  or exists (
    select 1
    from public.parent_students ps
    join public.parents p on p.id = ps.parent_id
    where ps.student_id = students.id
      and p.profile_id = (select auth.uid())
      and ps.tenant_id = students.tenant_id
      and p.tenant_id = students.tenant_id
  )
);

create policy students_manage_tenant on public.students
for all to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','academic_support'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','academic_support'])
  )
);

-- Payments: remove global accountant/admin policy and the policy that let any
-- student/parent role read every payment. Portal access is relationship-based.
drop policy if exists "Accountants can manage payments" on public.payments;
drop policy if exists "Students can view their payments" on public.payments;
drop policy if exists payments_tenant_isolation on public.payments;
drop policy if exists payments_select_tenant on public.payments;
drop policy if exists payments_manage_tenant on public.payments;
drop policy if exists payments_select_student_guardian on public.payments;

create policy payments_select_tenant on public.payments
for select to authenticated
using (
  private.can_access_tenant(tenant_id)
  and private.has_tenant_role(array['admin','accountant','cashier'])
);

create policy payments_manage_tenant on public.payments
for all to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','accountant','cashier'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','accountant','cashier'])
  )
);

create policy payments_select_student_guardian on public.payments
for select to authenticated
using (
  exists (
    select 1 from public.students s
    where s.id = payments.student_id
      and s.profile_id = (select auth.uid())
      and s.tenant_id = payments.tenant_id
  )
  or exists (
    select 1
    from public.parent_students ps
    join public.parents p on p.id = ps.parent_id
    where ps.student_id = payments.student_id
      and p.profile_id = (select auth.uid())
      and p.tenant_id = payments.tenant_id
      and coalesce(ps.can_view_financial_records, false)
  )
);

-- Parent/guardian rows: remove staff-role policies that were not tenant-bound.
drop policy if exists guardian_view_own_parent on public.parents;
drop policy if exists parents_tenant_isolation on public.parents;
drop policy if exists parents_select_scoped on public.parents;
drop policy if exists parents_manage_scoped on public.parents;

create policy parents_select_scoped on public.parents
for select to authenticated
using (
  profile_id = (select auth.uid())
  or (
    private.can_access_tenant(tenant_id)
    and private.has_tenant_role(array['admin','academic_support','receptionist','hr_manager'])
  )
);

create policy parents_manage_scoped on public.parents
for all to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','academic_support','receptionist'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','academic_support','receptionist'])
  )
);

drop policy if exists guardian_view_linked_parent_students on public.parent_students;
drop policy if exists parent_students_tenant_isolation on public.parent_students;
drop policy if exists parent_students_select_scoped on public.parent_students;
drop policy if exists parent_students_manage_scoped on public.parent_students;

create policy parent_students_select_scoped on public.parent_students
for select to authenticated
using (
  (
    private.can_access_tenant(tenant_id)
    and private.has_tenant_role(array['admin','academic_support','receptionist','hr_manager'])
  )
  or exists (
    select 1 from public.parents p
    where p.id = parent_students.parent_id
      and p.profile_id = (select auth.uid())
  )
);

create policy parent_students_manage_scoped on public.parent_students
for all to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','academic_support'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','academic_support'])
  )
);

-- Attendance: remove role-only cross-tenant management policy.
drop policy if exists "Staff can manage attendance" on public.attendance;
drop policy if exists attendance_tenant_isolation on public.attendance;
drop policy if exists attendance_select_scoped on public.attendance;
drop policy if exists attendance_manage_scoped on public.attendance;

create policy attendance_select_scoped on public.attendance
for select to authenticated
using (
  (
    private.can_access_tenant(tenant_id)
    and private.has_tenant_role(array['admin','teacher','academic_support','hr_manager'])
  )
  or person_id = (select auth.uid())
  or exists (
    select 1 from public.students s
    where s.id = attendance.person_id
      and s.profile_id = (select auth.uid())
      and s.tenant_id = attendance.tenant_id
  )
  or exists (
    select 1 from public.staff e
    where e.id = attendance.person_id
      and e.profile_id = (select auth.uid())
      and e.tenant_id = attendance.tenant_id
  )
);

create policy attendance_manage_scoped on public.attendance
for all to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','teacher','academic_support','hr_manager'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','teacher','academic_support','hr_manager'])
  )
);

-- Employee leave: HR visibility and employee access must stay in the same tenant.
drop policy if exists "HR can view all leaves" on public.employee_leaves;
drop policy if exists "Employees can manage their leaves" on public.employee_leaves;
drop policy if exists employee_leaves_tenant_isolation on public.employee_leaves;
drop policy if exists employee_leaves_select_scoped on public.employee_leaves;
drop policy if exists employee_leaves_manage_scoped on public.employee_leaves;
drop policy if exists employee_leaves_employee_insert on public.employee_leaves;
drop policy if exists employee_leaves_employee_update on public.employee_leaves;

create policy employee_leaves_select_scoped on public.employee_leaves
for select to authenticated
using (
  exists (
    select 1 from public.staff e
    where e.id = employee_leaves.employee_id
      and e.profile_id = (select auth.uid())
      and e.tenant_id = employee_leaves.tenant_id
  )
  or (
    private.can_access_tenant(tenant_id)
    and private.has_tenant_role(array['admin','hr_manager'])
  )
);

create policy employee_leaves_manage_scoped on public.employee_leaves
for all to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','hr_manager'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','hr_manager'])
  )
);

create policy employee_leaves_employee_insert on public.employee_leaves
for insert to authenticated
with check (
  tenant_id = private.current_user_tenant_id()
  and status = 'pending'
  and approved_by is null
  and exists (
    select 1 from public.staff e
    where e.id = employee_leaves.employee_id
      and e.profile_id = (select auth.uid())
      and e.tenant_id = employee_leaves.tenant_id
  )
);

create policy employee_leaves_employee_update on public.employee_leaves
for update to authenticated
using (
  tenant_id = private.current_user_tenant_id()
  and status = 'pending'
  and exists (
    select 1 from public.staff e
    where e.id = employee_leaves.employee_id
      and e.profile_id = (select auth.uid())
      and e.tenant_id = employee_leaves.tenant_id
  )
)
with check (
  tenant_id = private.current_user_tenant_id()
  and status = 'pending'
  and approved_by is null
  and exists (
    select 1 from public.staff e
    where e.id = employee_leaves.employee_id
      and e.profile_id = (select auth.uid())
      and e.tenant_id = employee_leaves.tenant_id
  )
);

-- Payroll: remove global HR/accountant policy and tenant-wide unrestricted CRUD.
drop policy if exists "HR and Accountants can manage salaries" on public.salaries;
drop policy if exists "Employees can view their own salaries" on public.salaries;
drop policy if exists salaries_tenant_isolation on public.salaries;
drop policy if exists salaries_select_scoped on public.salaries;
drop policy if exists salaries_manage_scoped on public.salaries;

create policy salaries_select_scoped on public.salaries
for select to authenticated
using (
  exists (
    select 1 from public.staff e
    where e.id = salaries.employee_id
      and e.profile_id = (select auth.uid())
      and e.tenant_id = salaries.tenant_id
  )
  or (
    private.can_access_tenant(tenant_id)
    and private.has_tenant_role(array['admin','hr_manager','accountant'])
  )
);

create policy salaries_manage_scoped on public.salaries
for all to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','hr_manager','accountant'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin','hr_manager','accountant'])
  )
);

-- The legacy avatars bucket had an ALL policy for the public role, allowing
-- anonymous uploads/replacements/deletions. Application avatar uploads use the
-- branding bucket through authenticated server routes; deny direct object writes
-- to the legacy avatars bucket until a user-owned path contract is migrated.
drop policy if exists avatars_all on storage.objects;

-- Role catalog: no tenant administrator should be able to manage platform roles.
drop policy if exists roles_tenant_isolation on public.roles;
drop policy if exists roles_select_authenticated on public.roles;
drop policy if exists roles_insert_admins on public.roles;
drop policy if exists roles_update_admins on public.roles;
drop policy if exists roles_delete_admins on public.roles;

create policy roles_select_scoped on public.roles
for select to authenticated
using (
  tenant_id is null
  or private.can_access_tenant(tenant_id)
);

create policy roles_insert_scoped on public.roles
for insert to authenticated
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
    and coalesce(is_system, false) = false
  )
);

create policy roles_update_scoped on public.roles
for update to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
    and coalesce(is_system, false) = false
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
    and coalesce(is_system, false) = false
  )
);

create policy roles_delete_scoped on public.roles
for delete to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
    and coalesce(is_system, false) = false
  )
);

-- Role assignments: users can inspect their own assignments; tenant admins can
-- administer only roles owned by their tenant. Platform roles are platform-only.
drop policy if exists model_has_roles_select_authenticated on public.model_has_roles;
drop policy if exists model_has_roles_insert_admins on public.model_has_roles;
drop policy if exists model_has_roles_update_admins on public.model_has_roles;
drop policy if exists model_has_roles_delete_admins on public.model_has_roles;

create policy model_has_roles_select_scoped on public.model_has_roles
for select to authenticated
using (
  model_id = (select auth.uid())
  or private.is_platform_admin()
  or (
    private.has_tenant_role(array['admin'])
    and exists (
      select 1 from public.users target_user
      where target_user.id = model_has_roles.model_id
        and target_user.tenant_id = private.current_user_tenant_id()
    )
  )
  or exists (
    select 1 from public.roles r
    where r.id = model_has_roles.role_id
      and r.tenant_id = private.current_user_tenant_id()
  )
);

create policy model_has_roles_insert_scoped on public.model_has_roles
for insert to authenticated
with check (
  private.is_platform_admin()
  or (
    private.has_tenant_role(array['admin'])
    and exists (
      select 1 from public.roles r
      where r.id = model_has_roles.role_id
        and (
          (r.tenant_id = private.current_user_tenant_id() and coalesce(r.is_system, false) = false)
          or (r.tenant_id is null and coalesce(r.slug, '') not in ('super_admin','ceo'))
        )
    )
    and exists (
      select 1 from public.users target_user
      where target_user.id = model_has_roles.model_id
        and target_user.tenant_id = private.current_user_tenant_id()
    )
  )
);

create policy model_has_roles_update_scoped on public.model_has_roles
for update to authenticated
using (
  private.is_platform_admin()
  or (
    private.has_tenant_role(array['admin'])
    and exists (
      select 1 from public.roles r
      where r.id = model_has_roles.role_id
        and (
          (r.tenant_id = private.current_user_tenant_id() and coalesce(r.is_system, false) = false)
          or (r.tenant_id is null and coalesce(r.slug, '') not in ('super_admin','ceo'))
        )
    )
    and exists (
      select 1 from public.users target_user
      where target_user.id = model_has_roles.model_id
        and target_user.tenant_id = private.current_user_tenant_id()
    )
  )
)
with check (
  private.is_platform_admin()
  or (
    private.has_tenant_role(array['admin'])
    and exists (
      select 1 from public.roles r
      where r.id = model_has_roles.role_id
        and (
          (r.tenant_id = private.current_user_tenant_id() and coalesce(r.is_system, false) = false)
          or (r.tenant_id is null and coalesce(r.slug, '') not in ('super_admin','ceo'))
        )
    )
    and exists (
      select 1 from public.users target_user
      where target_user.id = model_has_roles.model_id
        and target_user.tenant_id = private.current_user_tenant_id()
    )
  )
);

create policy model_has_roles_delete_scoped on public.model_has_roles
for delete to authenticated
using (
  private.is_platform_admin()
  or (
    private.has_tenant_role(array['admin'])
    and exists (
      select 1 from public.roles r
      where r.id = model_has_roles.role_id
        and (
          (r.tenant_id = private.current_user_tenant_id() and coalesce(r.is_system, false) = false)
          or (r.tenant_id is null and coalesce(r.slug, '') not in ('super_admin','ceo'))
        )
    )
    and exists (
      select 1 from public.users target_user
      where target_user.id = model_has_roles.model_id
        and target_user.tenant_id = private.current_user_tenant_id()
    )
  )
);

drop policy if exists role_has_permissions_select_authenticated on public.role_has_permissions;
drop policy if exists role_has_permissions_insert_admins on public.role_has_permissions;
drop policy if exists role_has_permissions_update_admins on public.role_has_permissions;
drop policy if exists role_has_permissions_delete_admins on public.role_has_permissions;

create policy role_has_permissions_select_scoped on public.role_has_permissions
for select to authenticated
using (
  private.is_platform_admin()
  or exists (
    select 1 from public.roles r
    where r.id = role_has_permissions.role_id
      and (r.tenant_id is null or r.tenant_id = private.current_user_tenant_id())
  )
);

create policy role_has_permissions_insert_scoped on public.role_has_permissions
for insert to authenticated
with check (
  private.is_platform_admin()
  or (
    private.has_tenant_role(array['admin'])
    and exists (
      select 1 from public.roles r
      where r.id = role_has_permissions.role_id
        and r.tenant_id = private.current_user_tenant_id()
        and coalesce(r.is_system, false) = false
    )
  )
);

create policy role_has_permissions_update_scoped on public.role_has_permissions
for update to authenticated
using (
  private.is_platform_admin()
  or (
    private.has_tenant_role(array['admin'])
    and exists (
      select 1 from public.roles r
      where r.id = role_has_permissions.role_id
        and r.tenant_id = private.current_user_tenant_id()
        and coalesce(r.is_system, false) = false
    )
  )
)
with check (
  private.is_platform_admin()
  or (
    private.has_tenant_role(array['admin'])
    and exists (
      select 1 from public.roles r
      where r.id = role_has_permissions.role_id
        and r.tenant_id = private.current_user_tenant_id()
        and coalesce(r.is_system, false) = false
    )
  )
);

create policy role_has_permissions_delete_scoped on public.role_has_permissions
for delete to authenticated
using (
  private.is_platform_admin()
  or (
    private.has_tenant_role(array['admin'])
    and exists (
      select 1 from public.roles r
      where r.id = role_has_permissions.role_id
        and r.tenant_id = private.current_user_tenant_id()
        and coalesce(r.is_system, false) = false
    )
  )
);


-- Harden SECURITY DEFINER routines. Public/anon/authenticated execution is
-- revoked by default; only the three identity helpers remain callable by
-- authenticated sessions. Trigger functions continue to run through triggers,
-- and server-side service_role retains its explicit execute grant.
do $
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as signature
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prosecdef
  loop
    execute format(
      'alter function %s set search_path = pg_catalog, public, auth, extensions, net, storage',
      fn.signature
    );
    execute format(
      'revoke execute on function %s from public, anon, authenticated',
      fn.signature
    );
  end loop;
end
$;

grant execute on function public.get_my_role() to authenticated;
grant execute on function public.get_my_tenant_id() to authenticated;
grant execute on function public.rbac_is_admin() to authenticated;

-- These reporting views expose student, finance, HR or tenant hierarchy data.
-- Make them honor the invoking user's underlying-table RLS. public_branches is
-- intentionally left as the separately reviewed public directory projection.
alter view public.central_organizations set (security_invoker = true);
alter view public.overdue_invoices set (security_invoker = true);
alter view public.student_attendance_overview set (security_invoker = true);
alter view public.student_payment_summary set (security_invoker = true);
alter view public.teacher_workload set (security_invoker = true);
alter view public.tenant_branches_with_parent set (security_invoker = true);
alter view public.tenant_hierarchy set (security_invoker = true);
alter view public.upcoming_events set (security_invoker = true);


-- Tenant-wide isolation policies previously granted ALL commands to every
-- user in the tenant. Add restrictive write guards so permissive legacy
-- tenant policies cannot authorize writes by students/guardians or unrelated
-- staff. Reads remain governed by existing table-specific policies and must
-- receive a separate least-privilege review.
create or replace function private.tenant_write_roles(p_table_name text)
returns text[]
language sql
immutable
set search_path = pg_catalog
as $
  select case
    when p_table_name = any(array[
      'accounts','budgets','expenses','fee_installments','fee_items','fee_structures',
      'fee_types','fees','finance','installment_plans','invoice_items','invoices',
      'journals','payroll','payroll_items','petty_cash_entries','petty_cash_funds',
      'receipts','discounts','promotions'
    ]) then array['admin','accountant','cashier']::text[]
    when p_table_name = any(array[
      'asset_assignments','assets','book_copies','book_issues','book_purchases',
      'book_sales','books','inventory_categories','inventory_items',
      'inventory_transactions','item_condition_history','purchase_orders',
      'maintenance_requests','maintenance_tasks'
    ]) then array['admin','inventory_manager']::text[]
    when p_table_name = any(array[
      'academic_years','class_subjects','classes','course_content','course_details',
      'courses','departments','enrollments','exam_schedules','exams','grades',
      'homework','lesson_plans','lms_content','programs','certificates',
      'certificates_issued','holidays','homework_submissions'
    ]) then array['admin','academic_support','teacher']::text[]
    when p_table_name = any(array[
      'leave_requests','performance_reviews','recruitment'
    ]) then array['admin','hr_manager']::text[]
    when p_table_name = any(array[
      'announcements','complaints','events','event_venues','it_devices','it_tickets',
      'job_announcements','job_applications','jobs','notification_queue',
      'notification_templates','reservations'
    ]) then array['admin','receptionist','staff','it_support']::text[]
    when p_table_name = 'menu_items' then array['admin','kitchen_manager']::text[]
    when p_table_name = any(array[
      'report_categories','report_schedules','report_templates','reports'
    ]) then array['admin','accountant','hr_manager']::text[]
    else array['admin']::text[]
  end;
$;

revoke all on function private.tenant_write_roles(text) from public, anon;
grant execute on function private.tenant_write_roles(text) to authenticated;

do $
declare
  tbl record;
  insert_policy text;
  update_policy text;
  delete_policy text;
  scope_expression text;
begin
  for tbl in
    select distinct p.tablename
    from pg_policies p
    join information_schema.columns c
      on c.table_schema = p.schemaname
     and c.table_name = p.tablename
     and c.column_name = 'tenant_id'
    where p.schemaname = 'public'
      and p.cmd = 'ALL'
      and p.policyname like '%tenant_isolation%'
      and p.tablename not in (
        'users','students','parents','parent_students','payments','salaries',
        'employee_leaves','attendance','roles','businesses','branches'
      )
  loop
    insert_policy := left('pouyan_' || tbl.tablename || '_insert_guard', 63);
    update_policy := left('pouyan_' || tbl.tablename || '_update_guard', 63);
    delete_policy := left('pouyan_' || tbl.tablename || '_delete_guard', 63);
    scope_expression := format(
      '(auth.role() = ''authenticated'' and (private.is_platform_admin() or (tenant_id = private.current_user_tenant_id() and private.has_tenant_role(private.tenant_write_roles(%L)))))',
      tbl.tablename
    );

    execute format('drop policy if exists %I on public.%I', insert_policy, tbl.tablename);
    execute format('drop policy if exists %I on public.%I', update_policy, tbl.tablename);
    execute format('drop policy if exists %I on public.%I', delete_policy, tbl.tablename);

    execute format(
      'create policy %I on public.%I as restrictive for insert to public with check %s',
      insert_policy, tbl.tablename, scope_expression
    );
    execute format(
      'create policy %I on public.%I as restrictive for update to public using %s with check %s',
      update_policy, tbl.tablename, scope_expression, scope_expression
    );
    execute format(
      'create policy %I on public.%I as restrictive for delete to public using %s',
      delete_policy, tbl.tablename, scope_expression
    );
  end loop;
end
$;


-- Organization and branch records have separate read and write privileges.
drop policy if exists businesses_write_admins on public.businesses;
create policy businesses_manage_scoped on public.businesses
for all to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
  )
);

drop policy if exists branches_tenant_isolation on public.branches;
drop policy if exists branches_select_tenant on public.branches;
drop policy if exists branches_manage_tenant on public.branches;
create policy branches_select_tenant on public.branches
for select to authenticated
using (private.can_access_tenant(tenant_id));

create policy branches_manage_tenant on public.branches
for all to authenticated
using (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
  )
)
with check (
  private.is_platform_admin()
  or (
    tenant_id = private.current_user_tenant_id()
    and private.has_tenant_role(array['admin'])
  )
);

-- Journal lines inherit their tenant from the parent journal; only finance
-- roles can create, alter or remove them. Drop first so a reviewed staging
-- migration can be safely retried after a partial/manual test.
drop policy if exists journal_entries_insert_guard on public.journal_entries;
drop policy if exists journal_entries_update_guard on public.journal_entries;
drop policy if exists journal_entries_delete_guard on public.journal_entries;

create policy journal_entries_insert_guard on public.journal_entries
as restrictive for insert to public
with check (
  auth.role() = 'authenticated'
  and (
    private.is_platform_admin()
    or (
      private.has_tenant_role(array['admin','accountant'])
      and exists (
        select 1 from public.journals j
        where j.id = journal_entries.journal_id
          and j.tenant_id = private.current_user_tenant_id()
      )
    )
  )
);

create policy journal_entries_update_guard on public.journal_entries
as restrictive for update to public
using (
  auth.role() = 'authenticated'
  and (
    private.is_platform_admin()
    or (
      private.has_tenant_role(array['admin','accountant'])
      and exists (
        select 1 from public.journals j
        where j.id = journal_entries.journal_id
          and j.tenant_id = private.current_user_tenant_id()
      )
    )
  )
)
with check (
  auth.role() = 'authenticated'
  and (
    private.is_platform_admin()
    or (
      private.has_tenant_role(array['admin','accountant'])
      and exists (
        select 1 from public.journals j
        where j.id = journal_entries.journal_id
          and j.tenant_id = private.current_user_tenant_id()
      )
    )
  )
);

create policy journal_entries_delete_guard on public.journal_entries
as restrictive for delete to public
using (
  auth.role() = 'authenticated'
  and (
    private.is_platform_admin()
    or (
      private.has_tenant_role(array['admin','accountant'])
      and exists (
        select 1 from public.journals j
        where j.id = journal_entries.journal_id
          and j.tenant_id = private.current_user_tenant_id()
      )
    )
  )
);

commit;
