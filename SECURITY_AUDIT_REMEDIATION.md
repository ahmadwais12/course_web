# POUYAN ERP — Comprehensive Security & Integrity Audit

**Audit date:** 2026-12-14  
**Repository:** `ahmadwais12/course_web`  
**Supabase project:** `aswebfokceieahlktgfh`  
**Remediation branch:** `audit/comprehensive-security-and-integrity-remediation`

## Scope and confidence

This review used the connected GitHub and Supabase integrations. It inspected the repository tree, selected server helpers and high-risk API routes, database metadata, RLS policies, Storage buckets/policies, Supabase advisors, migration history, and Edge Function inventory.

Observed scale:
- 1,718 repository tree entries.
- 243 Next.js API route handlers.
- 226 public-schema tables; RLS is enabled on all 226.
- 45 tables have RLS enabled but no policies.
- 9 views were flagged by Supabase's security-definer-view advisor.
- 32 public-schema SECURITY DEFINER functions were found; the database advisor reported public/anon execute exposure for these.
- 50 public-schema functions were flagged for mutable or unset search_path.
- 48 public tables have no tenant_id column. Some are global catalogs/platform tables; others are operational data that need explicit ownership through a parent relation or tenant key.
- 30 Storage buckets exist; several public buckets have sensitive-sounding folders (e.g. student admissions/report cards, assignment submissions/graded work, HR/staff records, recruitment resumes, profile verification/IDs, inventory receipts/damages). A public bucket makes objects publicly readable when their object paths are known. The actual content and application URL usage must be checked before changing bucket visibility.

**Limitations:** This was not a complete manual review of every one of the 243 handlers or every UI component. No authenticated browser session was used to exercise the Netlify deployment. No local build, type-check, lint, unit test, or cross-tenant integration test was run through the GitHub connector. Supabase production schema and data were not modified. Findings are classified as confirmed code/database facts or follow-up verification items below.

## Critical verified findings

### P0 — Service-role authorization boundary

1. `requireBusinessAdmin()` previously checked only that a user was signed in, then returned a service-role Supabase client. Its business registry callers could therefore execute elevated reads/writes without proving platform-admin status.
2. `requireDashboardUser()` previously fell back to `user.user_metadata.role`. Supabase user metadata is user-editable and must not be trusted for authorization. It also did not reject missing/inactive profiles or require a tenant for ordinary staff.
3. `lib/supabase/admin.ts` accepted `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`, a public-prefixed environment variable that Next.js can expose to browser bundles.
4. The session proxy previously had a token-issued-at unit conversion error and returned the normal response from a broad catch, failing open if session validation failed.

**Changes committed to this branch:** authoritative active profile validation; no user_metadata authorization fallback; explicit platform/tenant admin guards; business registry restricted to platform roles; server-only service client and no NEXT_PUBLIC service-key fallback; fail-closed session validation and corrected millisecond timestamp comparison.

**Operator action:** remove any public-prefixed service-role key from Netlify and rotate the service-role key if it was ever configured with a NEXT_PUBLIC_ name or included in a client bundle. Confirm production environment variables are server-only.

### P0 — User and role administration APIs

The user, role, and permission endpoints had inconsistent or missing route-level authorization. The reviewed code included role/permission create handlers without explicit authentication guards and user handlers that depended on database policies while accepting client-selected target IDs, roles, and tenant IDs. The student collection/create routes also had a service-role path that checked sign-in but did not enforce tenant-admin/permission scope; the request body could nominate a tenant. Inventory API protection only checked sign-in while the underlying stores were shared JSON files.

**Changes committed to this branch:** role/permission catalog reads require a validated staff session; global permission catalog writes require platform-admin status; tenant admins can create and manage only their own custom roles; platform/system roles remain platform-managed; user list/create/update/delete require tenant-admin or platform-admin status; tenant users are scoped to their own tenant; safe built-in non-platform roles may be assigned, but platform roles cannot be assigned by tenant admins.

**Remaining:** review every role/permission ID route and all Auth user lifecycle operations for last-admin protection, self-deletion protection, transactionality, role immutability, and prevention of moving an account between tenants. Confirm that all role definitions and permissions in the live schema match the UI's assumptions.

### P0 — Cross-tenant RLS exposure

Confirmed policy examples in the live database included:
- `public.users.profiles_all_authenticated`: all authenticated users could satisfy the policy's role-only condition for all profiles.
- `public.businesses.businesses_select_authenticated`: any authenticated user could select all business rows.
- Student management, payment management, attendance management, salary management, leave management, and guardian-related policies included role-only predicates without consistent tenant predicates.
- The parent/guardian and payment policies allowed role classes to read records without consistently proving the specific student relationship and the financial/academic consent flags.
- Permissive PostgreSQL policies are OR-combined. A restrictive-looking tenant policy does not neutralize a separate broad permissive policy.

**Changes committed to this branch:** a staging migration draft introduces private tenant/role helper functions and replaces policies for users, businesses, students, payments, parents, parent-student links, attendance, employee leave, salaries, role catalog, and role assignments. The draft uses both USING and WITH CHECK for write policies and narrows student/guardian/payment access.

**Important:** the migration is not applied. It must be reviewed against actual production data and tested with at least two tenants, platform admins, tenant admins, teachers, cashiers, students, and guardians before deployment. The branch-role/branch-access model is not yet enforced by these policies. The new module-aware write guards are tenant-wide; they do not yet constrain a branch manager or teacher to specific branch_id records.

### P0 — Storage policy and public buckets

The live `storage.objects` policy list showed a single policy named `avatars_all` with command ALL, role public, and a condition only on `bucket_id = 'avatars'`. That condition did not constrain an object to its owner and included anonymous users. The reviewed application avatar routes write to the public `branding` bucket using authenticated server routes, not the legacy `avatars` bucket.

**Change committed to the staging migration draft:** drop the legacy `avatars_all` policy to prevent direct anonymous object writes through that policy.

**Remaining:** public buckets currently include sensitive-purpose folders, including `students`, `teachers`, `staff`, `profiles`, `recruitment`, `assignments`, `inventory`, `alumni`, `certificates`, and `temp`. Verify every upload/read path and convert sensitive buckets to private with signed URL delivery before changing bucket visibility. Do not blindly make buckets private until application code has been migrated, because existing public URLs may break. Add tenant/owner path conventions, file size/MIME validation, malware scanning where appropriate, and retention rules.

## High-priority verified findings

### Database views and functions
- Nine views were flagged as SECURITY DEFINER: `tenant_branches_with_parent`, `central_organizations`, `tenant_hierarchy`, `teacher_workload`, `student_payment_summary`, `upcoming_events`, `overdue_invoices`, `student_attendance_overview`, and `public_branches`.
- The inspected definitions show that several expose student names, payment totals, attendance metrics, teacher data, or tenant hierarchy. Convert to `security_invoker = true` where the caller's RLS should apply; otherwise revoke access from anon/authenticated and expose a narrowly scoped RPC/API.
- Thirty-two public SECURITY DEFINER functions were found with PUBLIC/anon/authenticated execute grants. The migration draft now sets a fixed search_path on public SECURITY DEFINER functions and revokes direct execution from PUBLIC, anon and authenticated by default; only `get_my_role()`, `get_my_tenant_id()`, and `rbac_is_admin()` are re-granted to authenticated sessions. This intentionally disables direct client RPC access to high-risk routines such as `process_payment`, `register_user`, `enroll_student`, `send_bulk_notification`, and `cleanup_old_logs`. Verify all app call sites before applying; any required public operation must be redesigned as a narrow, caller-verified wrapper.
- Fifty functions have mutable/unset search_path. Add a fixed safe search_path (usually `pg_catalog` plus schema-qualified object references) and qualify all object references. Test every function/trigger after hardening.

### RLS policy coverage and correctness
- 45 tables have RLS enabled but no policies. This normally denies direct anon/authenticated Data API access; it is an availability/integration issue, not evidence of public data exposure by itself. Determine whether each is service-role-only, internal, or intended for client access; add minimal policies only where required.
- Twelve SELECT policies use `USING (true)`. Some may be intentional reference catalogs, but each must be classified. Business directory is now replaced in the draft. Review public catalog data versus internal role mappings, forum data, and tenant-specific lookup data.
- Do not treat every policy with a null `with_check` field as automatically vulnerable: for UPDATE/ALL PostgreSQL can use the USING expression as the implicit WITH CHECK. Still make write policies explicit where practical and verify ownership cannot be changed.
- Replace deprecated `auth.role()` usage and use `TO authenticated` plus actual ownership/tenant predicates.
- The migration adds restrictive INSERT/UPDATE/DELETE guards to legacy tenant-wide `FOR ALL` policies, using module role allowlists. This is a write-side guard only; SELECT policies still need per-table and per-field review. Some portal write flows may need secure RPCs before the stricter policy set can be applied.

### Tenant and branch data model
- 48 tables lack `tenant_id`; some are intentionally platform/global (plans, business types, permission catalog, role pivots, etc.). Operational tables such as grades, attendance, schedules, progress, assignments, resources, parent messages, recruitment, and exam results need tenant ownership either directly or through a verified parent relation.
- The operational `branches` table has tenant_id, but branch_id is absent from most module tables. Current branch separation is therefore incomplete for records that need branch-specific access and reporting.
- Define one canonical hierarchy: platform → paying tenant/client organization → physical branch. Use one tenant-wide COA and branch/cost-center dimensions in journals. Add `user_branch_access` and enforce branch membership in APIs and RLS. Add composite constraints ensuring branch_id belongs to the same tenant_id.
- Avoid using `businesses`, `tenants`, and `branches` as competing sources of organization identity; document which table is authoritative.

### Inventory, assets, handovers and operations persistence
The reviewed stores `lib/inventory-store.ts`, `lib/asset-store.ts`, `lib/ops-store.ts`, `lib/handover-store.ts`, and `lib/verification-store.ts` persist business records in JSON files under the application working directory. Process-local queues do not coordinate multiple serverless instances. Netlify/serverless local filesystem persistence is not durable or safe for concurrent writes, and these stores do not provide tenant isolation. The API helper previously allowed any signed-in user to reach these stores.

**Temporary protective change committed to this branch:** `requireInventoryUser()` now fails closed for tenant users with a 503 until tenant-safe storage is available; only platform operators retain access to the legacy shared data for controlled migration. This intentionally disables tenant inventory/asset endpoints temporarily and must be communicated before rollout.

**Required replacement:** Supabase relational tables with tenant_id, branch_id, warehouse_id, stock movement ledger, immutable posted movements, transactional GRN/receipt/issue/transfer/adjustment operations, asset custody and handover event history, verification campaigns/sessions/evidence, idempotency keys, and audit trails. Migrate existing JSON records through a controlled import, reconcile counts and balances, then remove the JSON fallback. Do not simply switch to Supabase without preserving legacy records and transaction invariants.

### Finance and accounting integrity
- The payment POST route previously accepted client-supplied status and did not verify the student belonged to the acting tenant before recording payment. The GET route lacked an explicit dashboard authorization check.
- The payment route wrote a payment and updated the student's denormalized paid_amount in separate operations. This can leave the ledger and summary inconsistent on partial failure or concurrent writes.
- Expense create/update endpoints accept multiple statuses; enforce a maker-checker workflow and server-side status transitions.
- Journal, invoice, fee, payroll, expense, refund, gateway settlement, and book/inventory flows need transactional posting to a balanced general ledger. Enforce debit=credit, posted-journal immutability, reversal entries, closed-period locks, unique references, idempotency, and tenant/branch consistency.
- Do not count pending gateway transfers as paid. Verify webhook signature/timestamp server-side; browser redirects are not payment proof.
- Separate POUYAN SaaS subscription revenue from each tenant's student-fee revenue.

**Changes committed to this branch:** payment GET is authenticated and tenant-scoped; payment POST checks finance role, tenant membership and student ownership, ignores client status, and marks online methods pending; it avoids adding pending transactions to the denormalized paid amount and reports reconciliation warnings.

**Remaining:** replace payment write + paid_amount update with a single database transaction/RPC; use a sequence or tenant-scoped unique constraint for payment numbers; add idempotency; enforce refund and reversal logic; implement a formal reconciliation process.

### Build and dependency controls
- `next.config.mjs` currently has `typescript.ignoreBuildErrors: true`, so production builds can succeed while type errors remain. Remove this only after running a full type check and fixing the existing errors.
- Both `package-lock.json` and `pnpm-lock.yaml` exist. Select one package manager and make CI/Netlify use the matching lockfile and install command.
- Run dependency audit, pin security-sensitive dependencies, and keep lockfile updates reproducible.
- Auth local config includes a six-character minimum password, email confirmations disabled, and secure password change disabled. Confirm the production Supabase Auth settings and raise them to the organization’s security standard; local config alone does not prove production settings.

### Migration drift
The live Supabase migration history returned empty, while the repository contains migration files. Do not apply new migrations until the team reconciles the actual live schema with the repository migration history. Generate a baseline or safe adoption plan, verify every migration's preconditions, and test on a Supabase staging branch.

## Changes made on this GitHub branch

- `lib/dashboard-api.ts`: no metadata role fallback; requires `is_active = true` and a tenant for ordinary staff; adds platform-admin and tenant-admin guards.
- `lib/business-access.ts`: platform-role check before returning service-role access.
- `lib/supabase/admin.ts`: server-only module; removes public-prefixed service key fallback.
- `proxy.ts`: fails closed on session-validation errors and unset/inactive account status; fixes JWT issued-at unit conversion.
- `app/api/payments/route.ts`: explicit payment-view and payment-create permission checks, tenant scoping, student tenant validation, client status ignored, and pending online-payment handling.
- `app/api/users/route.ts`: tenant-admin authorization, tenant-scoped list/create, role tenant validation.
- `app/api/users/[id]/route.ts`: tenant-admin authorization and target/role tenant checks.
- `app/api/roles/route.ts`, `app/api/permissions/route.ts`, ID routes: authenticated catalog reads and platform-admin writes.
- `supabase/migrations/20261214_tenant_isolation_and_rbac_hardening.sql`: reviewed migration draft; not applied to Supabase. It also hardens public SECURITY DEFINER function search_path/execute grants, switches eight sensitive views to security-invoker mode, and adds restrictive module-role write guards.

## Required validation before production

1. Reconcile migration history and schema drift on a staging database.
2. Run the migration in staging only; inspect every statement and resulting policy.
3. Create at least two test tenants with two branches each. Test cross-tenant reads/writes for all roles.
4. Test student and guardian relationship permissions, including revoked links and denied financial/academic flags.
5. Test platform Super Admin/CEO, tenant Admin, branch manager, teacher, HR, accountant, cashier, student and guardian permissions.
6. Test storage upload/read/update/delete on every bucket, especially sensitive buckets; confirm public URLs do not expose private records.
7. Test payment concurrency, duplicate submissions, pending settlement, refunds, reversals, and reconciliation.
8. Migrate sample inventory/assets/handovers/verification JSON data; compare row counts, quantities, and stock valuation before/after.
9. Run `npm run lint`, `npm run type-check`, `npm test`, and `npm run build`. Fix existing errors before enabling strict production build.
10. Run Supabase security/performance advisors again; review every remaining SECURITY DEFINER function/view and mutable search_path warning.
11. Deploy to a preview/staging Netlify site and execute browser workflows; only then open production rollout plan.

## Status

This branch contains targeted code fixes and a migration draft. It is **not a complete production remediation**. No Supabase production migration was applied, no production deployment was made, and no build/test suite was run in this session. Do not merge or deploy until the required validation is complete.


## Additional critical API and operational safeguards

- `app/api/students/route.ts` used a service-role client after a sign-in-only check. The tenant ID could be supplied by the request body. This is now gated by an active dashboard profile, tenant scope, and student-create permission; list queries are tenant-filtered.
- `app/api/students/[id]/route.ts` now checks `students.view` for non-admin staff, filters by tenant, and removes financial and guardian contact fields unless the corresponding permissions are present.
- `app/api/businesses/upload/route.ts` previously allowed any authenticated user to upload to a public branding bucket. It now requires tenant-admin/platform-admin and stores under a tenant-specific prefix.
- `lib/inventory-api.ts` previously accepted any authenticated user; it now blocks tenant access to the shared JSON stores until the relational migration is complete. This is a temporary availability trade-off for confidentiality and tenant isolation.
- Student and guardian account creation now requires at least eight characters in this endpoint; production Supabase Auth password policy must still be aligned globally.
- The live `avatars_all` Storage policy was public-role ALL on the legacy `avatars` bucket. The migration draft drops it. The actual avatar API uses the public `branding` bucket through server-side upload; that bucket still needs tenant-aware path and read policy review.
