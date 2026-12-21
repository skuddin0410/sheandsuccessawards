#!/usr/bin/env node
// Build the deployable site into ./dist (Node 20+, no dependencies).
//  - Pages are published at their original clean URLs: about.dc.html -> /about, index.dc.html -> /index.html
//  - Relative links/asset paths are rewritten to root-absolute so they work from any URL
//  - React runtime is served from /vendor (committed in the repo) so no page loads a third-party script
//  - sitemap.xml and robots.txt are generated
import { readdir, readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SITE = process.env.SITE_URL || 'https://sheandsuccessawards.ca';
const ENV = process.env.ENV_NAME || 'production';
const COMPONENTS = new Set(['SiteHeader', 'SiteFooter']);
// STATIC_HOST=1 (Vercel/Netlify preview): write pages as dist/<name>.html so the host's clean-URL feature serves /about etc.
const STATIC_HOST = !!process.env.STATIC_HOST;
// BASE_PATH='/repo-name' when the site is served from a sub-folder (e.g. GitHub Pages project site).
const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');

await rm(dist, { recursive: true, force: true });
await mkdir(join(dist, STATIC_HOST ? '' : 'pages'), { recursive: true });

const rewrite = (src) => src
  .replace(/(["'(])index\.dc\.html/g, `$1${BASE}/`)
  .replace(/(["'(])([a-z0-9-]+)\.dc\.html/g, (m, q, name) => `${q}${BASE}/${name}`)
  .replace(/(["'(])assets\//g, `$1${BASE}/assets/`)
  .replace(/(["'])(\.\/)?site-config\.js/g, `$1${BASE}/site-config.js`)
  .replace(/(["'])\.\/support\.js/g, `$1${BASE}/support.js`);

const pages = [];
for (const f of await readdir(root)) {
  if (!f.endsWith('.dc.html')) continue;
  const name = f.slice(0, -'.dc.html'.length);
  const html = rewrite(await readFile(join(root, f), 'utf8'));
  if (COMPONENTS.has(name)) { await writeFile(join(dist, f), html); continue; }
  // Extension-less object keys; deploy.sh uploads them with Content-Type text/html.
  const key = name === 'index' ? 'index.html' : name;
  if (STATIC_HOST) await writeFile(join(dist, `${name}.html`), html);
  else await writeFile(join(dist, 'pages', key), html);
  if (name !== '404') pages.push(name === 'index' ? '/' : `/${name}`);
}

await cp(join(root, 'assets'), join(dist, 'assets'), { recursive: true });
await cp(join(root, 'site-config.js'), join(dist, 'site-config.js'));

// React, ReactDOM and Babel are committed in ./vendor; support.js loads them relative to its own URL.
await cp(join(root, 'vendor'), join(dist, 'vendor'), { recursive: true });
await cp(join(root, 'support.js'), join(dist, 'support.js'));

const today = new Date().toISOString().slice(0, 10);
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${SITE}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
await writeFile(join(dist, 'robots.txt'), ENV === 'production' ? `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n` : `User-agent: *\nDisallow: /\n`);
console.log(`Built ${pages.length} pages into dist/ for ${ENV}`);
