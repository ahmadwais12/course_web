/**
 * Work around Netlify's Windows edge bundler path bug.
 * The Next.js runtime registers middleware modules with `{ windows: false }`,
 * so `require('./chunks/[turbopack]_runtime.js')` misses the virtual module map.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(
  root,
  'node_modules',
  '@netlify',
  'plugin-nextjs',
  'edge-runtime',
  'lib',
  'cjs.ts'
);

if (!fs.existsSync(target)) {
  console.error('Netlify Next.js runtime cjs.ts not found. Run npm install first.');
  process.exit(1);
}

const before = fs.readFileSync(target, 'utf8');
const after = before.replaceAll('{ windows: false }', '{ windows: true }');
if (after === before) {
  if (before.includes('{ windows: true }')) {
    console.log('Netlify Windows edge path patch already applied.');
    process.exit(0);
  }
  console.error('Expected windows:false markers were not found; plugin source may have changed.');
  process.exit(1);
}
fs.writeFileSync(target, after);
console.log('Patched Netlify Windows edge path handling.');
