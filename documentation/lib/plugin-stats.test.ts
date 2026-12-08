import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getPluginStats, readPluginStats } from './plugin-stats';

interface FakeRepoOptions {
  commands: number;
  agents: number;
  skills: number;
  rules: string[];
  version: string | null;
}

// Cria um repositório falso em diretório temporário.
function fakeRepo(opts: FakeRepoOptions): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'plugin-stats-'));
  fs.mkdirSync(path.join(root, 'commands'));
  fs.mkdirSync(path.join(root, 'agents'));
  // O arquivo de regras mora dentro de uma skill; ela conta como uma das `skills`.
  fs.mkdirSync(path.join(root, 'skills/advpl-code-review/scripts'), { recursive: true });
  for (let i = 0; i < opts.commands; i++) fs.writeFileSync(path.join(root, `commands/c${i}.md`), '#');
  for (let i = 0; i < opts.agents; i++) fs.writeFileSync(path.join(root, `agents/a${i}.md`), '#');
  for (let i = 0; i < opts.skills - 1; i++) {
    fs.mkdirSync(path.join(root, `skills/s${i}`), { recursive: true });
    fs.writeFileSync(path.join(root, `skills/s${i}/SKILL.md`), '#');
  }
  fs.writeFileSync(
    path.join(root, 'skills/advpl-code-review/scripts/advpl-lint.rules'),
    opts.rules.join('\n') + '\n',
  );
  if (opts.version !== null) {
    fs.mkdirSync(path.join(root, '.claude-plugin'));
    fs.writeFileSync(
      path.join(root, '.claude-plugin/plugin.json'),
      JSON.stringify({ name: 'x', version: opts.version }),
    );
  }
  return root;
}

describe('readPluginStats', () => {
  it('conta comandos, agentes, skills, regras e lê a versão', () => {
    const root = fakeRepo({ commands: 3, agents: 2, skills: 4, rules: ['ADV001\terror', '# comentario', '', 'ADV002\twarn'], version: '9.8.7' });
    expect(readPluginStats(root)).toEqual({ version: '9.8.7', commands: 3, agents: 2, skills: 4, lintRules: 2 });
  });
  it('falha quando uma contagem é zero', () => {
    expect(() => readPluginStats(fakeRepo({ commands: 0, agents: 2, skills: 4, rules: ['ADV001\terror'], version: '1.0.0' }))).toThrow(/commands/);
  });
  it('falha quando falta plugin.json', () => {
    const root = fakeRepo({ commands: 1, agents: 1, skills: 1, rules: ['ADV001\terror'], version: null });
    expect(() => readPluginStats(root)).toThrow(/plugin\.json/);
  });
  it('lê o repositório real com os números atuais', () => {
    expect(getPluginStats()).toMatchObject({ commands: 16, agents: 10, skills: 19, lintRules: 22, version: '1.7.0' });
  });
});
