import fs from 'node:fs';
import path from 'node:path';

export interface PluginStats {
  version: string;
  commands: number;
  agents: number;
  skills: number;
  lintRules: number;
}

const RULES_FILE = 'skills/advpl-code-review/scripts/advpl-lint.rules';

// Lê o diretório ou falha nomeando o item que falta.
function listDir(repoRoot: string, rel: string, label: string): fs.Dirent[] {
  const dir = path.join(repoRoot, rel);
  if (!fs.existsSync(dir)) {
    throw new Error(`plugin-stats: caminho de ${label} não existe: ${rel}`);
  }
  return fs.readdirSync(dir, { withFileTypes: true });
}

function assertPositive(label: string, value: number): number {
  if (value === 0) {
    throw new Error(`plugin-stats: contagem de ${label} deu 0`);
  }
  return value;
}

// Conta os números do plugin a partir do repositório (mesmas regras do CI).
export function readPluginStats(repoRoot: string): PluginStats {
  const commands = assertPositive(
    'commands',
    listDir(repoRoot, 'commands', 'commands').filter((e) => e.isFile() && e.name.endsWith('.md')).length,
  );
  const agents = assertPositive(
    'agents',
    listDir(repoRoot, 'agents', 'agents').filter((e) => e.isFile() && e.name.endsWith('.md')).length,
  );
  const skills = assertPositive(
    'skills',
    listDir(repoRoot, 'skills', 'skills').filter((e) => e.isDirectory()).length,
  );

  const rulesPath = path.join(repoRoot, RULES_FILE);
  if (!fs.existsSync(rulesPath)) {
    throw new Error(`plugin-stats: arquivo de lintRules não existe: ${RULES_FILE}`);
  }
  const lintRules = assertPositive(
    'lintRules',
    fs.readFileSync(rulesPath, 'utf8').split(/\r?\n/).filter((l) => /^ADV\d{3}\t/.test(l)).length,
  );

  const manifestPath = path.join(repoRoot, '.claude-plugin/plugin.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error('plugin-stats: .claude-plugin/plugin.json não existe');
  }
  const manifest: unknown = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const version = (manifest as { version?: unknown }).version;
  if (typeof version !== 'string' || version === '') {
    throw new Error('plugin-stats: campo version ausente em plugin.json');
  }

  return { version: version.replace(/^v/, ''), commands, agents, skills, lintRules };
}

let cache: PluginStats | undefined;

// O build roda em documentation/, então a raiz do repositório é o diretório pai.
export function getPluginStats(): PluginStats {
  cache ??= readPluginStats(path.resolve(process.cwd(), '..'));
  return cache;
}
