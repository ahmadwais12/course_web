# Advanced Netlify Integration – Complete Production Deployment

Act as a Senior DevOps Engineer and Netlify Deployment Specialist.

I have an existing Netlify account:

Netlify Team:
https://app.netlify.com/teams/ahmad-wais-sarwari/projects

My objective is to fully integrate my existing application with Netlify and prepare it for a reliable production deployment.

IMPORTANT: First inspect the existing implementation and the Netlify configuration created in the previous phase. Do not duplicate or overwrite working configurations.

## 1. Netlify Account and Site Connection

Prepare the project for connection to my existing Netlify team.

Requirements:
- Verify Netlify CLI authentication.
- Verify the currently selected Netlify team.
- Identify whether a Netlify site already exists for this project.
- Link the local project to the correct existing Netlify site.
- Avoid creating duplicate sites.
- Verify the site ID and project association.
- Do not expose authentication tokens.
- Do not change or disconnect other Netlify projects.

Commands:
- netlify login
- netlify status
- netlify link

If authentication or account selection requires browser interaction, explain the required manual steps.

## 2. GitHub Continuous Deployment (CI/CD)

Configure GitHub as the source repository for Netlify.

Requirements:
- Connect the correct GitHub repository.
- Configure the production branch.
- Enable automatic deployment on production branch pushes.
- Enable deploy previews for pull requests.
- Ensure preview deployments use appropriate environment variables.
- Avoid deploying incomplete or broken builds.
- Preserve the existing GitHub repository and branches.

Expected workflow:

Developer → Cursor → GitHub → Netlify Build → Production Deployment.

Do not push code or modify GitHub repository settings without my permission.

## 3. Production Build Configuration

Verify and optimize the existing Netlify build configuration.

Check:
- Build command.
- Publish directory.
- Base directory.
- Node.js version.
- Package manager.
- Dependency installation.
- Build environment.
- Build caching.
- Production and preview contexts.

Ensure that the application can be built successfully from a clean GitHub checkout.

## 4. Custom Domain and HTTPS

Prepare the project for a custom domain.

Requirements:
- Explain how to add an existing domain.
- Configure the domain through Netlify's dashboard when authorized.
- Explain primary domain and domain aliases.
- Enable HTTPS using Netlify's supported TLS certificate provisioning.
- Enable automatic HTTPS renewal.
- Explain DNS configuration.
- Identify whether DNS is managed by Netlify or an external provider.
- Avoid modifying existing DNS records without approval.

Document all required DNS records and configuration steps.

## 5. Environment Variables and Secrets Management

Implement a production-safe environment variable strategy.

Requirements:
- Identify all required variables.
- Separate development, preview, and production environments.
- Never expose private credentials.
- Never commit .env files.
- Document all variables in NETLIFY_SETUP.md.
- Verify that frontend public variables are not being mistaken for secrets.
- Ensure that production builds receive the correct configuration.

Do not copy secret values into documentation, source files, terminal output, or GitHub commits.

## 6. Security Configuration

Review and implement appropriate security measures.

Where compatible with the existing application, configure:

- Content-Security-Policy.
- Strict-Transport-Security.
- X-Content-Type-Options.
- Referrer-Policy.
- Permissions-Policy.
- Secure redirect handling.
- Appropriate cache-control policies.

Do not introduce an overly restrictive Content-Security-Policy that breaks existing external APIs, authentication, images, fonts, or integrations.

Review CORS requirements if the frontend connects to a separate backend.

## 7. SPA Routing and Error Handling

If this is a single-page application:

- Configure correct SPA fallback.
- Prevent 404 errors when refreshing nested routes.
- Preserve existing application routing.
- Configure custom 404 handling if appropriate.
- Verify direct navigation to nested URLs.

Do not add SPA redirects to frameworks that already handle their own routing differently.

## 8. Deployment Previews and Rollbacks

Configure and document:

- Deploy previews.
- Production deployments.
- Deploy logs.
- Build failure handling.
- Previous deployment access.
- Deployment rollback.
- Environment-specific configuration.

Explain how to restore a previous working deployment if a new deployment introduces problems.

## 9. Netlify Functions and Backend Compatibility

Inspect whether the application requires server-side functionality.

If Netlify Functions are appropriate:
- Organize functions in the correct directory.
- Configure their paths.
- Avoid exposing credentials.
- Validate incoming requests.
- Implement appropriate error handling.

If the project uses Laravel or another independently hosted backend:
- Do not migrate it automatically.
- Keep the existing backend architecture.
- Configure the frontend API endpoint.
- Document backend hosting requirements.
- Configure the necessary CORS settings.

## 10. Performance and SEO

Verify:

- Production asset optimization.
- Image optimization opportunities.
- Browser caching.
- Compression.
- Sitemap availability.
- robots.txt availability.
- Canonical URLs.
- Metadata.
- Open Graph metadata.
- Correct status codes.
- HTTPS redirects.

Do not overwrite existing SEO configurations unnecessarily.

## 11. Deployment Verification

Run all appropriate checks before production deployment.

Checklist:

- [ ] Netlify account authenticated.
- [ ] Correct team selected.
- [ ] Correct site linked.
- [ ] GitHub repository connected.
- [ ] Build command verified.
- [ ] Publish directory verified.
- [ ] Environment variables documented.
- [ ] Security configuration reviewed.
- [ ] SPA routing tested where applicable.
- [ ] Production build successful.
- [ ] Preview deployment tested.
- [ ] Custom domain requirements documented.
- [ ] HTTPS configuration verified when available.
- [ ] Application functionality verified.

## 12. Documentation

Create or update these documents:

1. NETLIFY_SETUP.md
2. DEPLOYMENT_GUIDE.md
3. ENVIRONMENT_VARIABLES.md
4. PRODUCTION_CHECKLIST.md

Include exact commands and dashboard navigation instructions.

## 13. Final Instructions

Work carefully in phases.

First inspect the existing implementation.

Then implement the configurations that can safely be completed locally.

For account-level operations, use Netlify CLI or the Netlify dashboard only when authentication and permissions are available.

Never:
- Hardcode tokens.
- Expose secrets.
- Delete existing configurations without justification.
- Change unrelated application code.
- Push to GitHub without permission.
- Change DNS records without permission.
- Deploy to production without my explicit approval.

At the end, provide a detailed report showing:

1. What was implemented.
2. What files were created or modified.
3. What was successfully tested.
4. What requires manual dashboard configuration.
5. What requires my authorization.
6. The exact commands for the first production deployment.

Begin with a complete inspection of the current project and continue with the implementation.