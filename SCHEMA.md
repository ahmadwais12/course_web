# DreamFlow course_web — Database schema (agent reference)

## Always check this file first

When you need **table names, columns, FKs, CHECKs, or defaults** for Supabase / Postgres work in this repo:

1. Open and read **`new_schema.sql`** at the repo root.
2. Treat it as the **current live schema snapshot** exported from Supabase (context only — do **not** run it as a migration).
3. Prefer `new_schema.sql` over guessing columns or inventing tables that are not listed there.
4. For **new** tables or column changes, also compare with `supabase/migrations/*.sql` (migrations may add tables that are not yet in a refreshed dump).

**Do not** invent schema from memory. **Do not** assume Laravel/Spatie table layouts unless they appear in `new_schema.sql` or a migration.

## What `new_schema.sql` is

| Fact | Detail |
|------|--------|
| Path | `new_schema.sql` (repo root) |
| Purpose | Context dump of `public.*` tables from Supabase |
| Runnable? | **No** — header says it is not meant to be executed |
| Refresh | Re-export from Supabase when the live DB changes, then replace this file |

## Tables currently listed (~100)

`platforms`, `tenants`, `users`, `addresses`, `departments`, `students`, `teachers`, `staff`, `programs`, `classes`, `discounts`, `promotions`, `payments`, `expenses`, `salaries`, `fee_types`, `fee_structures`, `student_fee_assignments`, `fee_installments`, `accounts`, `journals`, `journal_entries`, `receipts`, `petty_cash_funds`, `petty_cash_entries`, `audit_log`, `record_history`, `payroll`, `payroll_items`, `attendance`, `exams`, `grades`, `support_tickets`, `announcements`, `events`, `event_registrations`, `feedback`, `certificates`, `exam_results`, `student_progress`, `parent_messages`, `courses`, `admin_course_assignments`, `branches`, `course_details`, `student_assignments`, `student_grades`, `student_attendance`, `student_schedules`, `course_resources`, `leads`, `reception_events`, `invoices`, `library_books`, `book_issues`, `library_members`, `digital_library`, `recruitment`, `job_applications`, `job_announcements`, `chat_groups`, `chat_group_members`, `chat_messages`, `chat_calls`, `notifications`, `notification_settings`, `user_devices`, `notification_templates`, `notification_queue`, `leave_types`, `employee_leaves`, `student_leaves`, `student_leave_tracking`, `device_sessions`, `student_affairs`, `student_groups`, `student_group_members`, `home_hero_sections`, `home_features`, `home_stats`, `home_testimonials`, `academic_years`, `semesters`, `subjects`, `class_subjects`, `student_enrollments`, `timetables`, `rooms`, `parent_students`, `teacher_qualifications`, `student_documents`, `installment_plans`, `homework`, `homework_submissions`, `lesson_plans`, `holidays`, `system_logs`, `api_keys`, `webhooks`, `vehicles`, `businesses`

## Gaps to watch

This dump may **omit** tables that exist only via newer migrations (examples agents often need):

- RBAC: `permissions`, `roles`, `role_has_permissions`, `model_has_roles` (see `supabase/migrations/20261105_rbac_roles_permissions.sql` and `20261123_seed_module_crud_permissions.sql`)
- Business registry: `businesses` (central + branch rows with `role_id` → Admin / Branch Admin; see `supabase/migrations/20261124_businesses_and_branch_roles.sql`). Distinct from campus `branches`.
- Plans / CMS / inventory / AI tables added in other migrations under `supabase/migrations/`

If a feature needs a table not in `new_schema.sql`, search `supabase/migrations/` and the codebase before creating a new migration.

## Permissions (related)

Page abilities use Karwann-style names: `{module}.{action}` with actions `create`, `edit`, `delete`, `view`.

- Catalog: `lib/permission-modules.ts`
- Route → module: `lib/route-permissions.ts`
- Seed: `supabase/migrations/20261123_seed_module_crud_permissions.sql` or UI **Seed page CRUD + CEO** on `/users/permissions`
- CEO + Super Admin receive all permissions

## Agent checklist (schema tasks)

- [ ] Read the relevant `CREATE TABLE` block(s) in `new_schema.sql`
- [ ] Confirm column names / types / nullability before writing queries or forms
- [ ] Cross-check migrations if the table is missing from the dump
- [ ] Do not run `new_schema.sql` against the database
- [ ] Do not run `php artisan migrate` / `supabase db reset` unless the user explicitly asks
