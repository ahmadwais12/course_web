# Production checklist

## Repository and build

- [ ] Review and commit only intended changes; current checkout has many uncommitted files.
- [ ] Standardize to one package manager and lockfile.
- [x] Node 24 selected in `.nvmrc` and `netlify.toml`.
- [x] Netlify build command is `npm run build`; Netlify Next.js runtime supplies server output handling.
- [ ] Remove `typescript.ignoreBuildErrors` and fix type errors.
- [ ] Confirm a clean GitHub checkout installs dependencies and completes the build.
- [ ] Confirm durable storage replaces JSON filesystem writes for production.

## Account and CI/CD

- [x] `netlify status` verifies `ahmad.wais.sarwari786@gmail.com` / team `ahmad-wais-sarwari`.
- [x] Site created and linked: `course-web-411` (`5b581884-0c1a-4104-8af0-4290ea0ce8fe`).
- [ ] Correct GitHub repository connected: `ahmadwais12/course_web`.
- [ ] Production branch is `main`.
- [ ] Deploy Previews enabled and tested.
- [ ] Preview and production variables scoped correctly.

## Security and runtime

- [ ] `SUPABASE_SERVICE_ROLE_KEY` configured as server-only secret; no `NEXT_PUBLIC_` service key.
- [ ] Rotate service-role key if it was ever included in a browser bundle.
- [ ] Gemini key configured only in contexts that need it.
- [ ] Validate authentication, API routes, CORS, Supabase RLS, and runtime persistence.
- [ ] Review CSP origins and test it in preview before enforcing a policy.
- [x] Security headers present in `netlify.toml` (HSTS, nosniff, referrer, permissions).
- [ ] Confirm HTTPS redirect on deployed domain after certificate is active.

## Domain and operations

- [ ] Domain ownership and primary domain confirmed.
- [ ] DNS records reviewed and updated by an authorized owner.
- [ ] Netlify certificate active; forced HTTPS works; automatic renewal enabled.
- [ ] `robots.txt`, `sitemap.xml`, canonical URLs, metadata, and public status codes checked.
- [ ] Deploy logs and recovery steps reviewed; previous good deployment identified.
- [ ] Application smoke test completed on preview.
- [ ] Production deploy approved and smoke-tested.
