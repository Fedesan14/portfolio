import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
const root = resolve(import.meta.dirname, '../dist');
const headersText = await readFile(resolve(root, 'security-headers.conf'), 'utf8');
const security = Object.fromEntries(
  [...headersText.matchAll(/add_header ([\w-]+) "([^"]+)" always;/g)].map((match) => [
    match[1],
    match[2],
  ]),
);
const portFlag = process.argv.indexOf('--port');
const port = Number(portFlag >= 0 ? process.argv[portFlag + 1] : process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.json': 'application/json',
  '.txt': 'text/plain',
};
const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  let file;
  try {
    file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + sep) && file !== root) throw new Error('Invalid path');
    if (/security-headers\.conf$/.test(file)) throw new Error('Private build artifact');
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    const content = await readFile(file);
    const compress =
      content.length >= 1024 &&
      /\.(html|js|css|json|xml|svg)$/.test(file) &&
      request.headers['accept-encoding']?.includes('gzip');
    response.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control':
        url.pathname.startsWith('/assets/') && !url.pathname.startsWith('/assets/fonts/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache',
      ...security,
      ...(compress ? { 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' } : {}),
    });
    response.end(compress ? gzipSync(content) : content);
  } catch {
    const html = await readFile(
      resolve(root, /^\/en(?:\/|$)/.test(url.pathname) ? 'en/404.html' : '404.html'),
    );
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', ...security });
    response.end(html);
  }
});
server.listen(port, '127.0.0.1', () => console.log(`Portfolio preview: http://127.0.0.1:${port}`));
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    server.closeAllConnections();
    server.close(() => process.exit(0));
  });
