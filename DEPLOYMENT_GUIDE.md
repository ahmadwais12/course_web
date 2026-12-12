# Deployment guide

## Current Netlify binding

- Account: `ahmad.wais.sarwari786@gmail.com`
- Team: `ahmad-wais-sarwari`
- Linked site: `course-web-411` (`5b581884-0c1a-4104-8af0-4290ea0ce8fe`)
- URL: https://course-web-411.netlify.app
- Admin: https://app.netlify.com/projects/course-web-411
- Git repository: **not linked yet** (requires GitHub OAuth in the dashboard)

## Before connecting Git / deploying

1. Review and commit only the intended application changes; this working tree already has extensive uncommitted work.
2. Choose npm or pnpm and retain one lockfile. The current Netlify config uses `npm run build` and the repository has `package-lock.json`.
3. Remove `typescript.ignoreBuildErrors` after fixing any reported type errors.
4. Confirm JSON file-backed stores are not used for production writes, and configure the Supabase variables listed in [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md).
5. Confirm `netlify status` shows the account and `course-web-411` site above.

## Link GitHub (manual)

```text
Project → Manage → Developer settings → Continuous deployment → Link repository
→ Link to an existing repository… → GitHub → ahmadwais12/course_web
→ Production branch: main → enable Deploy Previews
```

Authorize the Netlify GitHub app when prompted. This step cannot complete without your GitHub login.

## First preview

After the site is linked to the GitHub repository, create a pull request from a reviewed branch. Verify:

- Deploy Preview is produced and reports Node 24 and Next.js runtime.
- Server and browser Supabase clients use the preview's configured values.
- Authentication, Supabase reads/writes, API Route Handlers, image loading, camera scanning, audio input, and nested-route refresh all work.
- No production-only secret is unnecessarily available to an untrusted preview.
- The preview does not claim the production canonical URL.

## First production deployment (requires your approval)

After preview succeeds and production env vars / domain are ready:

```powershell
# Option A — Git push to main (after reviewed commit)
git push origin main

# Option B — CLI draft then promote (only when you explicitly approve)
netlify deploy
netlify deploy --prod
```

No code was pushed and no production deploy was triggered during this setup.

## Rollback

From the site **Deploys** page, open the last known good production deployment and choose **Publish deploy**. Verify the site and critical APIs after rollback. Investigate database migrations separately because republishing a previous frontend cannot undo changes in Supabase.

## Domain setup

Add your domain in **Domain management**, set the primary domain, and add aliases you own. Follow the exact DNS records Netlify displays for this site at the current DNS provider. Netlify provisions and renews HTTPS automatically after DNS verification. Enable forced HTTPS after certificate issuance. Preserve unrelated DNS and email records.
