import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';

describe('fontes locais', () => {
  it('nenhum código do site importa next/font/google', () => {
    const raiz = path.join(__dirname, '..');
    const achados: string[] = [];
    const varrer = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) varrer(p);
        else if (/\.tsx?$/.test(e.name) && !e.name.endsWith('.test.ts') && fs.readFileSync(p, 'utf8').includes('next/font/google')) achados.push(p);
      }
    };
    for (const d of ['app', 'components', 'lib']) varrer(path.join(raiz, d));
    expect(achados).toEqual([]);
  });

  it('as fontes e as licenças estão no repositório', () => {
    for (const f of ['inter-tight-latin.woff2', 'inter-latin.woff2', 'jetbrains-mono-latin.woff2', 'OFL-Inter.txt', 'OFL-InterTight.txt', 'OFL-JetBrainsMono.txt'])
      expect(fs.existsSync(path.join(__dirname, '..', 'fonts', f)), f).toBe(true);
  });
});
