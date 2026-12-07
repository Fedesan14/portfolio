import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
const root = resolve(import.meta.dirname, '../dist');
const manifest = JSON.parse(await readFile(resolve(root, 'route-manifest.json'), 'utf8'));
for (const path of manifest.routes) {
  const file = resolve(root, path.slice(1), 'index.html');
  const html = await readFile(file, 'utf8');
  for (const token of [
    '<h1',
    'rel="canonical"',
    'hreflang="es"',
    'hreflang="en"',
    'hreflang="x-default"',
    'data-styled=',
    'application/ld+json',
  ])
    if (!html.includes(token)) throw new Error(`Missing ${token} in ${path}`);
  if (/<!--app-(html|styles|head)-->|lorem ipsum|href="#"|href="javascript:/i.test(html))
    throw new Error(`Incomplete output in ${path}`);
  if (Buffer.byteLength(html) > 180_000) throw new Error(`HTML budget exceeded: ${path}`);
}
const scripts = (await readdir(resolve(root, 'assets'))).filter((file) => file.endsWith('.js'));
let compressedJS = 0;
let largestChunk = 0;
for (const file of scripts) {
  const data = await readFile(resolve(root, 'assets', file));
  compressedJS += gzipSync(data).length;
  largestChunk = Math.max(largestChunk, data.length);
}
const fonts = (await readdir(resolve(root, 'assets/fonts'))).filter((file) =>
  file.endsWith('.woff2'),
);
let fontBytes = 0;
for (const file of fonts) fontBytes += (await stat(resolve(root, 'assets/fonts', file))).size;
if (compressedJS > 240_000 || largestChunk > 260_000 || fontBytes > 100_000)
  throw new Error(
    `Asset budget exceeded: JS gzip ${compressedJS}, largest ${largestChunk}, fonts ${fontBytes}`,
  );
const png = await readFile(resolve(root, 'social-card.png'));
if (png.subarray(1, 4).toString() !== 'PNG') throw new Error('Missing real social-card PNG');
const csp = await readFile(resolve(root, 'security-headers.conf'), 'utf8');
if (
  csp.includes('unsafe-eval') ||
  !csp.includes("frame-ancestors 'none'") ||
  !csp.includes('sha256-')
)
  throw new Error('Invalid security headers');
console.log(
  `Static output verified: ${manifest.routes.length} public routes, JS gzip ${(compressedJS / 1000).toFixed(1)} kB, largest chunk ${(largestChunk / 1000).toFixed(1)} kB, fonts ${(fontBytes / 1000).toFixed(1)} kB.`,
);
