# Environment variables

Add values in **course-web-411 → Project configuration → Environment variables**
(https://app.netlify.com/projects/course-web-411/configuration/env). Do not commit `.env` files or values. Scope each variable to the contexts that need it, and redeploy after changing server runtime values.

Until a custom domain is live, set Production `NEXT_PUBLIC_SITE_URL` to `https://course-web-411.netlify.app`.

## Required for the web app

| Variable | Visibility | Contexts | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Production and Deploy Previews | Supabase project URL used by browser and server clients. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Production and Deploy Previews | Supabase anon/publishable key; access must be protected by RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret, server only | Production; preview only if preview APIs need privileged Supabase operations | Admin API key used by server routes. Never prefix with `NEXT_PUBLIC_`. |
| `GEMINI_API_KEY` | Secret, server only | Production; preview only when testing AI features | Gemini provider key. `GOOGLE_GEMINI_API_KEY` is a supported code fallback; prefer one canonical name. |
| `NEXT_PUBLIC_SITE_URL` | Public | Production and Deploy Previews | Canonical origin for SEO URLs. Set the production domain in Production and preview origin only if preview metadata needs it. |

Optional public branding variables are `NEXT_PUBLIC_SOCIAL_GITHUB`, `NEXT_PUBLIC_SOCIAL_LINKEDIN`, `NEXT_PUBLIC_SOCIAL_YOUTUBE`, and `NEXT_PUBLIC_SOCIAL_DISCORD`.

## Do not use as Netlify app storage configuration

`ASSETS_DATA_PATH`, `BACKUP_DIR`, `CHANGE_LOG_PATH`, `HANDOVER_DATA_PATH`, `INVENTORY_DATA_PATH`, `OPS_DATA_PATH`, and `VERIFICATION_DATA_PATH` point to local JSON/filesystem stores. Netlify functions have ephemeral local filesystems; these values do not make writes durable. Migrate production persistence to Supabase or an appropriate object/database service before enabling features that write those stores.

The standalone `scripts/backup-worker.mjs` also reads `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BACKUP_ENCRYPTION_PASSPHRASE`, `BACKUP_DIR`, and optionally `BACKUP_POLL_MS`, `PG_DUMP_BIN`, and `ZIP_BIN`. The worker invokes `pg_dump` and is not a Netlify web function; configure it on a persistent worker host, not as a site build command. Other migration scripts refer to `DIRECT_URL`, `POSTGRES_URL`, `SUPABASE_DATABASE_URL`, `SUPABASE_DB_URL`, and `SUPABASE_URL`; these are not baseline web deployment requirements.

## Secret exposure review

`NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` appears as a fallback in server code and is unsafe as a configuration name because Next.js exposes `NEXT_PUBLIC_*` values to browser code at build time. Do not set it in Netlify. Remove that fallback after reviewing the existing local changes; rotate the Supabase service-role key if it has ever been exposed in a deployed client bundle. No secret values were read or copied during this setup.
