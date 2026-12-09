// Gera out/og-image.png (1200x630) a partir de og/og-image.html e de out/stats.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/**
 * @typedef {{ commands: number, agents: number, skills: number, lintRules: number }} OgStats
 */

const WIDTH = 1200;
const HEIGHT = 630;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/**
 * @param {OgStats} s
 * @returns {string}
 */
export function ogChips(s) {
  for (const key of /** @type {const} */ (['commands', 'agents', 'skills', 'lintRules'])) {
    const v = s?.[key];
    if (!Number.isInteger(v) || v < 1) {
      throw new Error(`og-image: "${key}" inválido em stats (${JSON.stringify(v)}) — esperado inteiro ≥ 1`);
    }
  }
  return `${s.commands} comandos · ${s.agents} agentes · ${s.skills} skills · ${s.lintRules} regras de lint`;
}

/**
 * @param {string} outDir
 * @returns {OgStats}
 */
export function readStats(outDir) {
  const file = path.join(outDir, 'stats.json');
  if (!fs.existsSync(file)) {
    throw new Error(`og-image: ${file} não existe — rode npm run build antes`);
  }
  const stats = JSON.parse(fs.readFileSync(file, 'utf8'));
  ogChips(stats);
  return stats;
}

/**
 * @param {Buffer} buf
 * @returns {{ width: number, height: number }}
 */
export function pngSize(buf) {
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error('og-image: o arquivo não é um PNG');
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

async function main() {
  const [outDir = 'out'] = process.argv.slice(2);
  const stats = readStats(outDir);
  const chips = ogChips(stats);
  const { chromium } = await import('@playwright/test');
  const html = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../og/og-image.html');
  const target = path.join(outDir, 'og-image.png');

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
    await page.goto(pathToFileURL(html).href);
    await page.locator('[data-og="chips"]').evaluate((el, text) => {
      el.textContent = text;
    }, chips);
    await page.evaluate(() => document.fonts.ready);
    const fonts = ['900 80px "Inter Tight"', '500 24px "JetBrains Mono"'];
    for (const font of fonts) {
      const ok = await page.evaluate((f) => document.fonts.check(f), font);
      if (!ok) throw new Error(`og-image: fonte não carregou (${font}) — a imagem sairia com fonte substituta`);
    }
    const faces = await page.evaluate(() =>
      [...document.fonts].map((f) => ({ family: f.family.replace(/['"]/g, ''), status: f.status })),
    );
    for (const family of ['Inter Tight', 'JetBrains Mono']) {
      if (!faces.some((f) => f.family === family && f.status === 'loaded')) {
        throw new Error(`og-image: nenhuma face "${family}" com status loaded em document.fonts — a imagem sairia com fonte substituta`);
      }
    }
    await page.screenshot({ path: target, type: 'png' });
  } finally {
    await browser.close();
  }

  const size = pngSize(fs.readFileSync(target));
  if (size.width !== WIDTH || size.height !== HEIGHT) {
    throw new Error(`og-image: tamanho ${size.width}x${size.height}, esperado ${WIDTH}x${HEIGHT}`);
  }
  console.log(`og-image: ok (${chips}) fontes: Inter Tight 900, JetBrains Mono 500`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main();
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
