# Backup module deployment notes

## Current application architecture

DreamFlow is a Next.js 16 App Router application using Supabase PostgreSQL, Supabase Storage, and server route handlers. The existing `/inventory/backups` implementation only creates ZIP files from local JSON stores. The app has no Flutter package manifest, PostgreSQL dump/restore worker, or configured durable backup destination.

The new backup foundation adds a reviewed table and bucket registry, job and schedule metadata, per-backup manifests, table/file inventory, and logs. Server routes use `requireSystemAdmin()` before accessing the service-role client. Table names and bucket names in job requests are checked against enabled server-side registry entries and the live Supabase Storage catalog. `scripts/backup-worker.mjs` processes queued full and custom export jobs on a separate Linux worker, uses `pg_dump` and `zip`, downloads selected Storage objects with retries, writes file checksums and a manifest, encrypts the ZIP in an AES-256-GCM envelope, and marks the archive verified only after it is written and hashed.

## Apply the metadata migration

Review and apply `supabase/migrations/20261207_backup_management.sql` using the project's normal Supabase migration workflow. Do not execute `new_schema.sql`; it is a schema reference dump. The migration seeds the public-table registry from `information_schema` and excludes credential and operational audit tables by default. Review and explicitly enable any excluded table only after confirming it is appropriate for backup.

## Application routes

- `GET /api/system/backups/catalog` returns the enabled table registry and Storage buckets for CEO/Super Admin users.
- `GET /api/system/backups/jobs` returns recent job status records.
- `POST /api/system/backups/jobs` validates a full or custom scope against the server registry and inserts a queued job.
- Restore and archive validation job requests return `503` until a trusted worker supports them.
- The legacy local JSON ZIP endpoints remain limited to their original four data files. They are now restricted to CEO/Super Admin users and are not a database or Storage backup.

## Trusted worker still required

The migration discovers current Storage buckets but leaves them disabled. Review tables and buckets before enabling them in their registry tables; new buckets must be reviewed before they can be included. Run the worker on a dedicated Linux host with PostgreSQL client tools (`pg_dump`) and the `zip` executable. Set `BACKUP_DIR` to a durable private volume shared with the Next.js app so the authenticated download route can serve completed archives. Start it with `node scripts/backup-worker.mjs` and supervise it with the host's service manager. The worker claims queued jobs, rechecks the selected registry scope, and records failures in `backup_logs`.

Worker environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `BACKUP_DIR`, and `BACKUP_ENCRYPTION_PASSPHRASE`. Optional: `BACKUP_POLL_MS`, `PG_DUMP_BIN`, and `ZIP_BIN`. Keep every secret in the worker's secret manager; never use `NEXT_PUBLIC_*` for secrets. The current worker uses Node's scrypt KDF with AES-256-GCM and stores only the encrypted archive. It exports database tables and selected files but does not restore archives or decrypt them, does not execute schedules or retention, and does not provide cancellation or resumable jobs. Progress currently reports queued/running/final phases, not per-file percentage. Add a supported decrypt-and-validate flow, staged restore with transaction/constraint handling, signed short-lived downloads, retention/scheduling execution, and cancellation/recovery before calling the module production-complete. Full restore must be tested against a separate Supabase project before use.

Until that worker is deployed, job records remain queued. A queued job is not a backup and the interface states that explicitly. No automatic retention deletion or restore action is enabled.
