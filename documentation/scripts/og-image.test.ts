import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ogChips, pngSize, readStats } from './og-image.mjs';

describe('og-image', () => {
  it('monta as etiquetas com os números do plugin', () => {
    expect(ogChips({ commands: 16, agents: 10, skills: 19, lintRules: 22 })).toBe(
      '16 comandos · 10 agentes · 19 skills · 22 regras de lint',
    );
  });

  it('recusa número zero ou ausente', () => {
    expect(() => ogChips({ commands: 16, agents: 10, skills: 0, lintRules: 22 })).toThrow();
    expect(() => ogChips({ commands: 16, agents: 10, skills: 19 } as never)).toThrow();
  });

  it('avisa quando stats.json não existe', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
    try {
      expect(() => readStats(dir)).toThrow(/rode npm run build/);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('valida o conteúdo de stats.json', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
    try {
      fs.writeFileSync(path.join(dir, 'stats.json'), JSON.stringify({ commands: 1, agents: 2, skills: 3, lintRules: 4 }));
      expect(readStats(dir)).toMatchObject({ commands: 1, lintRules: 4 });
      fs.writeFileSync(path.join(dir, 'stats.json'), JSON.stringify({ commands: 0, agents: 2, skills: 3, lintRules: 4 }));
      expect(() => readStats(dir)).toThrow();
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('lê largura e altura do PNG', () => {
    const png1x1 = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
      'base64',
    );
    expect(pngSize(png1x1)).toEqual({ width: 1, height: 1 });
    expect(() => pngSize(Buffer.from('nao e png'))).toThrow();
  });
});
