# Netlify setup

## Live site status (2026-12-12)

- Production URL is live: https://course-web-411.netlify.app
- First successful publish used a Windows CLI deploy. Local `fs.rename` of `.next` fails with `EPERM` on this machine; the Next.js runtime needed a copy/delete fallback during publish.
- Root `proxy.ts` (Node middleware) currently breaks Netlify Edge packaging (`Cannot find module './chunks/[turbopack]_runtime.js'`). That deploy temporarily skipped `proxy.ts`. Session force-logout middleware is therefore not active on Netlify until the OpenNext/Netlify adapter fix lands or we ship an Edge-safe middleware split.
- Prefer linking GitHub and building on Netlify’s Linux builders for future deploys when possible.

## Verified account (2026-12-12)

| Item | Value |
| --- | --- |
| User | Ahmad wais Sarwari |
| Email | `ahmad.wais.sarwari786@gmail.com` |
| Team | Ahmad wais Sarwari’s team |
| Team slug | `ahmad-wais-sarwari` |
| Team URL | https://app.netlify.com/teams/ahmad-wais-sarwari/projects |
| Site name | `course-web-411` (`course-web` was unavailable) |
| Site ID | `5b581884-0c1a-4104-8af0-4290ea0ce8fe` |
| Admin URL | https://app.netlify.com/projects/course-web-411 |
| Site URL | https://course-web-411.netlify.app |
| Local link | `.netlify/state.json` → site ID above |

CLI check:

```powershell
netlify status
```

## Repository findings

- Framework: Next.js 16 App Router, including server-rendered pages and `app/api/**` Route Handlers.
- Repository remote: `ahmadwais12/course_web`; current local branch: `main`.
- Build script: `npm run build`.
- Package manager: npm (`package-lock.json`). A `pnpm-lock.yaml` and pnpm-only `.npmrc` settings also exist; standardize before relying on fully deterministic installs.
- Node: `.nvmrc` and `netlify.toml` `[build.environment] NODE_VERSION = "24"`.

## Local configuration

`netlify.toml` sets:

- Build command: `npm run build`
- Base: `.`
- Node 24
- Security headers (HSTS, nosniff, referrer policy, permissions policy)
- No static `publish` directory (Next.js runtime owns output)
- No SPA fallback redirects (Next.js owns routing)

A Content-Security-Policy is not set yet: collect and test Supabase, fonts, PostHog, and image origins in a Deploy Preview before enforcing CSP.

## GitHub continuous deployment (manual — blocked on GitHub OAuth)

The site is **not** linked to GitHub yet. Netlify redirected to GitHub sign-in; that requires your GitHub credentials (not Netlify).

1. Open https://app.netlify.com/projects/course-web-411/configuration/developer-settings
2. Under **Continuous deployment → Repository**, choose **Link repository** → **Link to an existing repository…**
3. Select **GitHub** and authorize the Netlify GitHub app for `ahmadwais12/course_web`
4. Production branch: `main`
5. Enable Deploy Previews for pull requests
6. Confirm build command `npm run build` and leave publish directory empty (Next.js runtime)

Do not push unreviewed local changes. No production deploy was triggered by this setup.

## Environment variables

Add values in **Project configuration → Environment variables**. See [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md). Do not commit `.env` files or paste secrets into docs.

Minimum for a working deploy:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; never `NEXT_PUBLIC_`)
- `NEXT_PUBLIC_SITE_URL` (set to `https://course-web-411.netlify.app` until a custom domain is live)
- `GEMINI_API_KEY` if AI features are used in that context

## Domain and HTTPS

No custom domain was configured. When ready:

1. Project → **Domain management** → add domain / aliases
2. Set the primary domain
3. Apply the DNS records Netlify shows (do not change unrelated DNS without approval)
4. Wait for TLS provisioning; Netlify renews certificates automatically
5. Enable HTTPS redirect after the certificate is active

## Build and rollback

After Git is linked and env vars are set, a push to `main` (or an approved production deploy) should:

1. Detect Next.js runtime
2. Use Node 24
3. Run `npm run build`
4. Publish Route Handlers via Netlify’s Next.js adapter

Rollback: **Deploys** → open last good production deploy → **Publish deploy**. Rollback does not undo Supabase/schema changes.

## Important blockers before production

- `typescript.ignoreBuildErrors: true` in `next.config.mjs` — fix types before trusting builds
- JSON file stores under `data/` are not durable on Netlify serverless — use Supabase for production writes
- Dual npm/pnpm lockfiles — standardize
- Never set `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`

## References

- [Netlify Next.js runtime](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)
- [Netlify environment variables](https://docs.netlify.com/build/configure-builds/environment-variables/)
