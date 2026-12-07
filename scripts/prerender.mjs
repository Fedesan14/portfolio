import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { allRoutes, render, getSEO } from '../.ssr/entry-server.js';
import { loadEnv } from 'vite';

const root = resolve(import.meta.dirname, '..');
const template = await readFile(resolve(root, 'dist/index.html'), 'utf8');
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const scriptHashes = new Set();
for (const match of template.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))
  if (match[1])
    scriptHashes.add(`'sha256-${createHash('sha256').update(match[1]).digest('base64')}'`);
const routes = [...allRoutes(), '/404', '/en/404'];
for (const path of routes) {
  const { html, styles } = await render(path);
  const seo = getSEO(path);
  const json = JSON.stringify(seo.jsonld).replace(/</g, '\\u003c');
  scriptHashes.add(`'sha256-${createHash('sha256').update(json).digest('base64')}'`);
  const head = `<title>${escape(seo.title)}</title>
    <meta name="description" content="${escape(seo.description)}" />
    <meta name="robots" content="${seo.noindex ? 'noindex, follow' : 'index, follow'}" />
    <link rel="canonical" href="${escape(seo.canonical)}" />
    ${seo.alternates.map((alt) => `<link rel="alternate" hreflang="${alt.lang}" href="${escape(alt.href)}" />`).join('\n    ')}
    <link rel="alternate" hreflang="x-default" href="${escape(seo.defaultUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="fedesan." />
    <meta property="og:title" content="${escape(seo.title)}" />
    <meta property="og:description" content="${escape(seo.description)}" />
    <meta property="og:url" content="${escape(seo.canonical)}" />
    <meta property="og:locale" content="${seo.locale === 'es' ? 'es_AR' : 'en_US'}" />
    <meta property="og:image" content="https://fedesan.com/social-card.png" />
    <meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Federico Sanchez · Software Engineer" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escape(seo.title)}" />
    <meta name="twitter:description" content="${escape(seo.description)}" />
    <meta name="twitter:image" content="https://fedesan.com/social-card.png" />
    <script type="application/ld+json">${json}</script>`;
  const output = template
    .replace('lang="es"', `lang="${seo.locale}"`)
    .replace('<!--app-head-->', head)
    .replace('<!--app-styles-->', styles)
    .replace('<!--app-html-->', html);
  const target = path.endsWith('/404')
    ? resolve(root, 'dist', path.slice(1) + '.html')
    : resolve(root, 'dist', path.slice(1), 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, output);
}
await writeFile(
  resolve(root, 'dist/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${allRoutes()
    .map((path) => {
      const seo = getSEO(path);
      return `<url><loc>${seo.canonical}</loc>${[...seo.alternates, { lang: 'x-default', href: seo.defaultUrl }].map((alt) => `<xhtml:link rel="alternate" hreflang="${alt.lang}" href="${alt.href}"/>`).join('')}</url>`;
    })
    .join('')}</urlset>`,
);
await writeFile(
  resolve(root, 'dist/robots.txt'),
  'User-agent: *\nAllow: /\nSitemap: https://fedesan.com/sitemap.xml\n',
);
const env = loadEnv('production', root, 'VITE_');
let analyticsOrigin = '';
if (env.VITE_UMAMI_SCRIPT_URL && env.VITE_UMAMI_WEBSITE_ID) {
  const url = new URL(env.VITE_UMAMI_SCRIPT_URL);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(env.VITE_UMAMI_WEBSITE_ID)
  )
    throw new Error('Invalid Umami build configuration.');
  analyticsOrigin = url.origin;
}
const csp = `default-src 'self'; script-src 'self' ${[...scriptHashes].join(' ')} ${analyticsOrigin}; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' ${analyticsOrigin}; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests`;
const headers = `add_header Content-Security-Policy "${csp}" always;\nadd_header X-Content-Type-Options "nosniff" always;\nadd_header Referrer-Policy "strict-origin-when-cross-origin" always;\nadd_header X-Frame-Options "DENY" always;\nadd_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;\n`;
await writeFile(resolve(root, 'dist/security-headers.conf'), headers);
await writeFile(
  resolve(root, 'dist/route-manifest.json'),
  JSON.stringify({ routes: allRoutes(), generatedAt: new Date().toISOString() }, null, 2),
);
console.log(`Prerendered ${routes.length} routes with real content, CSS, SEO and CSP hashes.`);
