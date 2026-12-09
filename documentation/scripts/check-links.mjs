// Confere href/src internos do site exportado: página, âncora e basePath.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * @typedef {{ from: string, href: string, reason: 'missing-page' | 'missing-anchor' | 'missing-base' }} LinkError
 */

/** @param {string} dir @returns {string[]} */
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

/** @param {string} v */
const decode = (v) => {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
};

/**
 * @param {string} outDir
 * @param {string} basePath
 * @returns {Promise<LinkError[]>}
 */
export async function checkLinks(outDir, basePath) {
  const root = path.resolve(outDir);
  const htmlFiles = walk(root).filter((f) => f.endsWith('.html'));
  /** @type {Map<string, Set<string>>} */
  const ids = new Map();
  /** @type {Map<string, string>} */
  const sources = new Map();
  for (const f of htmlFiles) sources.set(f, fs.readFileSync(f, 'utf8'));

  /** @param {string} file */
  const idsOf = (file) => {
    let set = ids.get(file);
    if (!set) {
      set = new Set();
      const html = sources.get(file) ?? fs.readFileSync(file, 'utf8');
      for (const m of html.matchAll(/\sid=(?:"([^"]*)"|'([^']*)')/g)) set.add(decode(m[1] ?? m[2]));
      ids.set(file, set);
    }
    return set;
  };

  /** @param {string} urlPath caminho já sem basePath */
  const findPage = (urlPath) => {
    const rel = decode(urlPath).replace(/^\/+/, '').replace(/\/+$/, '');
    const candidates = rel === '' ? ['index.html'] : [rel, `${rel}.html`, path.join(rel, 'index.html')];
    for (const c of candidates) {
      const full = path.join(root, c);
      if (full.startsWith(root) && fs.existsSync(full) && fs.statSync(full).isFile()) return full;
    }
    return null;
  };

  const base = basePath.replace(/\/+$/, '');
  /** @type {LinkError[]} */
  const errors = [];

  for (const file of htmlFiles) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    let pageUrl = '/' + rel.replace(/\.html$/, '').replace(/(^|\/)index$/, '$1');
    const pageFull = base + (pageUrl === '/' ? '/' : pageUrl);
    const from = rel;

    for (const m of sources.get(file).matchAll(/\s(?:href|src)=(?:"([^"]*)"|'([^']*)')/g)) {
      const raw = (m[1] ?? m[2]).replace(/&amp;/g, '&').trim();
      if (raw === '' || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) continue;

      let target;
      if (raw.startsWith('#')) {
        target = new URL(pageFull + raw, 'http://local');
      } else {
        try {
          target = new URL(raw, 'http://local' + pageFull);
        } catch {
          continue;
        }
      }
      const pathname = target.pathname;
      const underBase = base === '' || pathname === base || pathname.startsWith(base + '/');
      if (!underBase) {
        errors.push({ from, href: raw, reason: 'missing-base' });
        continue;
      }
      const page = findPage(pathname.slice(base.length));
      if (!page) {
        errors.push({ from, href: raw, reason: 'missing-page' });
        continue;
      }
      const frag = target.hash.replace(/^#/, '');
      if (frag && page.endsWith('.html') && !idsOf(page).has(decode(frag))) {
        errors.push({ from, href: raw, reason: 'missing-anchor' });
      }
    }
  }
  return errors;
}

async function main() {
  const [outDir = 'out', basePath = '/advpl-specialist'] = process.argv.slice(2);
  const errors = await checkLinks(outDir, basePath);
  for (const e of errors) console.error(`${e.from}: ${e.href} (${e.reason})`);
  if (errors.length) {
    console.error(`check-links: ${errors.length} erro(s)`);
    process.exit(1);
  }
  console.log('check-links: ok');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
