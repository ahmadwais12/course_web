import { spawnSync } from 'node:child_process';
import path from 'node:path';

const runJs = path.join(
  process.env.APPDATA,
  'npm',
  'node_modules',
  'netlify-cli',
  'bin',
  'run.js'
);

const result = spawnSync(
  process.execPath,
  [
    runJs,
    'api',
    'getSite',
    '--data',
    JSON.stringify({ site_id: '5b581884-0c1a-4104-8af0-4290ea0ce8fe' }),
  ],
  { encoding: 'utf8', shell: false, maxBuffer: 10 * 1024 * 1024 }
);

const site = JSON.parse(result.stdout);
console.log(
  JSON.stringify(
    {
      name: site.name,
      ssl_url: site.ssl_url,
      state: site.state,
      published_deploy: site.published_deploy
        ? {
            id: site.published_deploy.id,
            state: site.published_deploy.state,
            url: site.published_deploy.ssl_url,
          }
        : null,
      password_context: site.password_context,
      has_password: Boolean(site.has_password ?? site.password),
      sso_login: site.sso_login,
      sso_login_context: site.sso_login_context,
      use_functions: site.use_functions,
    },
    null,
    2
  )
);
