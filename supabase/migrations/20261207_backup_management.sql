-- Backup catalog, job tracking, and audit metadata.
-- Actual pg_dump/pg_restore work is intentionally delegated to a trusted worker.

CREATE TABLE IF NOT EXISTS public.backup_table_registry (
  table_name text PRIMARY KEY,
  module text NOT NULL DEFAULT 'Other',
  description text NOT NULL DEFAULT '',
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT backup_table_registry_name_check CHECK (table_name ~ '^[a-z][a-z0-9_]*$')
);

CREATE TABLE IF NOT EXISTS public.backup_bucket_registry (
  bucket_name text PRIMARY KEY,
  description text NOT NULL DEFAULT '',
  enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT backup_bucket_registry_name_check CHECK (bucket_name <> '')
);

-- Discover buckets without approving them. An operator must review and enable
-- buckets before a backup request can include their contents.
INSERT INTO public.backup_bucket_registry (bucket_name, description, enabled)
SELECT name, 'Review this Storage bucket before enabling it for backup.', false
FROM storage.buckets
WHERE name !~ '^(supabase_|_internal)'
ON CONFLICT (bucket_name) DO NOTHING;

-- Only ordinary public tables are candidates. Sensitive operational tables are
-- excluded until an operator explicitly reviews and enables them.
INSERT INTO public.backup_table_registry (table_name, module, description, enabled)
SELECT t.table_name,
       CASE
         WHEN t.table_name ~ '(student|teacher|course|class|exam|grade|academic|subject|enroll|attendance)' THEN 'Academic'
         WHEN t.table_name ~ '(staff|department|leave|payroll|salary|recruit|job)' THEN 'HR'
         WHEN t.table_name ~ '(payment|expense|account|journal|receipt|invoice|fee|fund|loan)' THEN 'Finance'
         WHEN t.table_name ~ '(asset|inventory|stock|warehouse|vehicle|supplier|purchase)' THEN 'Inventory'
         WHEN t.table_name ~ '(message|notification|announcement|feedback|event|chat)' THEN 'Communication'
         ELSE 'Organization'
       END,
       'Approved public table: ' || t.table_name,
       t.table_name NOT IN ('api_keys', 'webhooks', 'system_logs', 'audit_log', 'record_history', 'device_sessions')
FROM information_schema.tables t
WHERE t.table_schema = 'public' AND t.table_type = 'BASE TABLE'
ON CONFLICT (table_name) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.backup_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type text NOT NULL CHECK (job_type IN ('full', 'custom', 'restore', 'validate')),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
  progress jsonb NOT NULL DEFAULT '{}'::jsonb,
  requested_scope jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE SET NULL,
  worker_id text,
  secure_token_hash text,
  started_at timestamptz,
  completed_at timestamptz,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.system_backups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_name text NOT NULL,
  backup_type text NOT NULL CHECK (backup_type IN ('full', 'custom')),
  backup_path text NOT NULL,
  backup_size bigint NOT NULL DEFAULT 0 CHECK (backup_size >= 0),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'verified')),
  manifest jsonb NOT NULL DEFAULT '{}'::jsonb,
  checksum_sha256 text,
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE SET NULL,
  job_id uuid REFERENCES public.backup_jobs(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  error_message text
);

CREATE TABLE IF NOT EXISTS public.backup_tables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_id uuid NOT NULL REFERENCES public.system_backups(id) ON DELETE CASCADE,
  table_name text NOT NULL,
  record_count bigint NOT NULL DEFAULT 0 CHECK (record_count >= 0),
  UNIQUE (backup_id, table_name)
);

CREATE TABLE IF NOT EXISTS public.backup_storage_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_id uuid NOT NULL REFERENCES public.system_backups(id) ON DELETE CASCADE,
  bucket_name text NOT NULL,
  file_path text NOT NULL,
  file_size bigint NOT NULL DEFAULT 0 CHECK (file_size >= 0),
  content_type text,
  checksum text,
  UNIQUE (backup_id, bucket_name, file_path)
);

CREATE TABLE IF NOT EXISTS public.backup_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_id uuid REFERENCES public.system_backups(id) ON DELETE CASCADE,
  job_id uuid REFERENCES public.backup_jobs(id) ON DELETE CASCADE,
  operation text NOT NULL,
  status text NOT NULL CHECK (status IN ('info', 'success', 'warning', 'error')),
  message text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.backup_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  cadence text NOT NULL CHECK (cadence IN ('daily', 'weekly', 'monthly')),
  backup_type text NOT NULL CHECK (backup_type IN ('full', 'custom')),
  configuration jsonb NOT NULL DEFAULT '{}'::jsonb,
  destination text NOT NULL,
  retention_count integer NOT NULL DEFAULT 7 CHECK (retention_count BETWEEN 1 AND 365),
  enabled boolean NOT NULL DEFAULT false,
  next_run_at timestamptz,
  created_by uuid REFERENCES public.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Expose only reviewed public-table FK edges to the trusted worker/API.
CREATE OR REPLACE FUNCTION public.backup_table_dependencies()
RETURNS TABLE(child_table text, parent_table text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT child.relname::text, parent.relname::text
  FROM pg_constraint fk
  JOIN pg_class child ON child.oid = fk.conrelid
  JOIN pg_namespace child_ns ON child_ns.oid = child.relnamespace
  JOIN pg_class parent ON parent.oid = fk.confrelid
  JOIN pg_namespace parent_ns ON parent_ns.oid = parent.relnamespace
  JOIN public.backup_table_registry child_registry
    ON child_registry.table_name = child.relname AND child_registry.enabled
  JOIN public.backup_table_registry parent_registry
    ON parent_registry.table_name = parent.relname AND parent_registry.enabled
  WHERE fk.contype = 'f'
    AND child_ns.nspname = 'public'
    AND parent_ns.nspname = 'public'
$$;

CREATE INDEX IF NOT EXISTS backup_jobs_status_created_idx ON public.backup_jobs(status, created_at DESC);
CREATE INDEX IF NOT EXISTS system_backups_tenant_created_idx ON public.system_backups(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS backup_logs_job_created_idx ON public.backup_logs(job_id, created_at);
CREATE INDEX IF NOT EXISTS backup_schedules_enabled_next_run_idx ON public.backup_schedules(enabled, next_run_at);

CREATE OR REPLACE FUNCTION public.backup_is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
      AND users.role IN ('super_admin', 'ceo')
      AND coalesce(users.is_active, true)
      AND users.deleted_at IS NULL
  );
$$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'backup_table_registry', 'backup_bucket_registry', 'backup_jobs', 'system_backups', 'backup_tables',
    'backup_storage_files', 'backup_logs', 'backup_schedules'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_admin_all', t);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.backup_is_admin()) WITH CHECK (public.backup_is_admin())',
      t || '_admin_all', t
    );
  END LOOP;
END $$;

REVOKE ALL ON public.backup_table_registry, public.backup_bucket_registry, public.backup_jobs, public.system_backups,
  public.backup_tables, public.backup_storage_files, public.backup_logs,
  public.backup_schedules FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.backup_table_registry, public.backup_bucket_registry, public.backup_jobs,
  public.system_backups, public.backup_tables, public.backup_storage_files,
  public.backup_logs, public.backup_schedules TO authenticated;
REVOKE ALL ON FUNCTION public.backup_table_dependencies() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.backup_table_dependencies() TO service_role;

NOTIFY pgrst, 'reload schema';
