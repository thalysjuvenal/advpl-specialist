// Servidor estático mínimo para o site exportado (out/), somente sob o basePath.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = '/advpl-specialist';
const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');
const port = Number(process.argv[2] ?? 4321);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

async function isFile(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

async function resolveFile(rel) {
  const target = path.resolve(OUT, '.' + path.sep + rel);
  if (target !== OUT && !target.startsWith(OUT + path.sep)) return null;
  for (const candidate of [target, target + '.html', path.join(target, 'index.html')]) {
    if (await isFile(candidate)) return candidate;
  }
  return null;
}

async function send(res, status, file) {
  const body = await readFile(file);
  res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
  res.end(body);
}

createServer(async (req, res) => {
  try {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
    } catch {
      pathname = '';
    }
    let file = null;
    if (pathname === BASE || pathname.startsWith(BASE + '/')) {
      file = await resolveFile(pathname.slice(BASE.length));
    }
    if (file) return await send(res, 200, file);
    const notFound = path.join(OUT, '404.html');
    if (await isFile(notFound)) return await send(res, 404, notFound);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch {
    res.writeHead(500);
    res.end('Internal error');
  }
}).listen(port, () => console.log(`serving ${OUT} on http://localhost:${port}${BASE}/`));
