// Verifica que só a prosa mudou nas páginas .mdx: código, comentários MDX,
// import/export e destinos de link devem ficar idênticos ao ref de comparação.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const INLINE =
  /(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n)[\s\S])*?(?<!`)\1(?!`)|\{\/\*[\s\S]*?\*\/\}|^(?:import|export)\b.*$|\]\(([^)\s]*)[^)]*\)/gm;

/**
 * Devolve, em ordem de aparição, os trechos que não podem mudar: blocos
 * cercados inteiros, crases, comentários MDX, linhas import/export e
 * destinos de link.
 * @param {string} source
 * @returns {string[]}
 */
export function extractProtected(source) {
  /** @type {string[]} */
  const out = [];
  /** @type {string[]} */
  let prose = [];

  const flushProse = () => {
    const text = prose.join('\n');
    prose = [];
    for (const m of text.matchAll(INLINE)) {
      out.push(m[2] !== undefined ? m[2] : m[0]);
    }
  };

  const lines = source.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const open = /^ {0,3}(`{3,}|~{3,})/.exec(lines[i]);
    if (!open) {
      prose.push(lines[i]);
      continue;
    }
    flushProse();
    const fence = open[1];
    const closeRe = new RegExp(`^ {0,3}${fence[0]}{${fence.length},}\\s*$`);
    const block = [lines[i]];
    while (i + 1 < lines.length) {
      i++;
      block.push(lines[i]);
      if (closeRe.test(lines[i])) break;
    }
    out.push(block.join('\n'));
  }
  flushProse();
  return out;
}

/**
 * Compara os segmentos protegidos de duas versões de um arquivo.
 * @param {string} before
 * @param {string} after
 * @returns {string[]} mensagens "segmento N difere" (N começa em 1)
 */
export function diffProtected(before, after) {
  const a = extractProtected(before);
  const b = extractProtected(after);
  const errors = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) errors.push(`segmento ${i + 1} difere`);
  }
  return errors;
}

/** @param {string[]} args @param {string} cwd */
const git = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/**
 * @param {string} base ref git de comparação
 * @param {string} dir pasta (relativa ao cwd) a conferir
 * @param {string} cwd
 * @returns {string[]} erros no formato "arquivo: motivo"
 */
export function checkDir(base, dir, cwd = process.cwd()) {
  const errors = [];
  // --relative: caminhos relativos ao cwd, então servem tanto para `git show ref:./x` quanto para o disco.
  const diff = git(['diff', '--name-status', '--no-renames', '--relative', '-z', base, '--', dir], cwd);
  /** @type {Map<string, string>} */
  const changes = new Map();
  // -z: campos separados por NUL, sem C-quoting de caminhos não ASCII.
  const parts = diff.split('\0').filter(Boolean);
  for (let k = 0; k + 1 < parts.length; k += 2) changes.set(parts[k + 1], parts[k]);
  for (const file of git(['ls-files', '-z', '--others', '--exclude-standard', '--', dir], cwd).split('\0').filter(Boolean)) {
    changes.set(file, 'A');
  }
  for (const [file, status] of [...changes].sort()) {
    if (status !== 'M') {
      errors.push(`${file}: status ${status} (criação, remoção ou renomeação não permitida)`);
      continue;
    }
    if (!file.endsWith('.mdx')) continue;
    const before = git(['show', `${base}:./${file}`], cwd);
    const after = fs.readFileSync(path.join(cwd, file), 'utf8');
    for (const msg of diffProtected(before, after)) errors.push(`${file}: ${msg}`);
  }
  return errors;
}

function main() {
  const args = process.argv.slice(2);
  const i = args.indexOf('--base');
  if (i === -1 || !args[i + 1]) {
    console.error('uso: node scripts/code-integrity.mjs --base <ref> [dir=content/docs]');
    process.exit(2);
  }
  const base = args[i + 1];
  const rest = args.filter((_, k) => k !== i && k !== i + 1);
  const dir = rest[0] ?? 'content/docs';
  const errors = checkDir(base, dir);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log(`code-integrity: ok (${dir} vs ${base})`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
