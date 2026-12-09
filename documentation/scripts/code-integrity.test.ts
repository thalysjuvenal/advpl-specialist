import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkDir, diffProtected, extractProtected } from './code-integrity.mjs';

describe('extractProtected', () => {
  it('extrai blocos, crases, comentários e destinos de link', () => {
    const src = 'Texto `a->b` e [x](/docs/y#z).\n\n{/* advpl-lint: anti-exemplo */}\n```c\nConOut("x")\n```\n';
    expect(extractProtected(src)).toEqual(['`a->b`', '/docs/y#z', '{/* advpl-lint: anti-exemplo */}', '```c\nConOut("x")\n```']);
  });
  it('acentuar prosa não muda os segmentos protegidos', () => {
    expect(extractProtected('Instalacao com `codigo`')).toEqual(extractProtected('Instalação com `codigo`'));
  });
  it('mudar código dentro de crase é detectado', () => {
    expect(extractProtected('use `funcao()`')).not.toEqual(extractProtected('use `função()`'));
  });
  it('crase e link dentro de bloco cercado pertencem ao bloco', () => {
    const src = '````md\n```c\n`x` [a](/b)\n```\n````\n';
    expect(extractProtected(src)).toEqual(['````md\n```c\n`x` [a](/b)\n```\n````']);
  });
  it('fechamento de crase tem o mesmo tamanho da abertura (` ```advpl ` ou ` ```tlpp `)', () => {
    const line = '- Blocos de código com linguagem especificada (` ```advpl ` ou ` ```tlpp `)';
    expect(extractProtected(line)).toEqual(['` ```advpl `', '` ```tlpp `']);
  });
  it('span de crase dupla com crase simples dentro é um segmento só', () => {
    expect(extractProtected('veja ``a`b`` aqui')).toEqual(['``a`b``']);
  });
  it('acentuar prosa ao lado desses spans mantém os segmentos', () => {
    const a = 'Use (` ```advpl ` ou ` ```tlpp `) e ``a`b`` no padrao do proposito.';
    const b = 'Use (` ```advpl ` ou ` ```tlpp `) e ``a`b`` no padrão do propósito.';
    expect(extractProtected(a)).toEqual(extractProtected(b));
    expect(extractProtected(a)).toHaveLength(3);
  });
  it('captura linhas import/export e cerca ~~~', () => {
    const src = "import X from 'x';\nexport const a = 1;\n\n~~~txt\nok\n~~~\n";
    expect(extractProtected(src)).toEqual(["import X from 'x';", 'export const a = 1;', '~~~txt\nok\n~~~']);
  });
});

describe('diffProtected', () => {
  it('aponta o índice do segmento que difere', () => {
    expect(diffProtected('`a` `b`', '`a` `c`')).toEqual(['segmento 2 difere']);
  });
  it('aponta segmento removido ou adicionado', () => {
    expect(diffProtected('`a`', '`a` `b`')).toEqual(['segmento 2 difere']);
  });
  it('sem diferenças devolve lista vazia', () => {
    expect(diffProtected('Olá `a`', 'Ola `a`')).toEqual([]);
  });
});

describe('checkDir (repositório git temporário)', () => {
  const g = (cwd: string, ...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=Teste', '-c', 'user.email=teste@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8' });

  function setup() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'integrity-'));
    const cwd = path.join(root, 'documentation');
    const dir = path.join(cwd, 'content', 'docs');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'página.mdx'), 'Instalacao com `codigo` e [x](/docs/y).\n');
    fs.writeFileSync(path.join(dir, 'outra.mdx'), 'Texto `a`\n');
    g(root, 'init', '-q');
    g(root, 'add', '.');
    g(root, 'commit', '-q', '-m', 'base');
    return { cwd, dir };
  }

  it('edição de prosa passa', () => {
    const { cwd, dir } = setup();
    fs.writeFileSync(path.join(dir, 'página.mdx'), 'Instalação com `codigo` e [x](/docs/y).\n');
    expect(checkDir('HEAD', 'content/docs', cwd)).toEqual([]);
  });
  it('edição de código falha e nomeia o arquivo (inclusive com acento no nome)', () => {
    const { cwd, dir } = setup();
    fs.writeFileSync(path.join(dir, 'página.mdx'), 'Instalacao com `código` e [x](/docs/y).\n');
    expect(checkDir('HEAD', 'content/docs', cwd)).toEqual(['content/docs/página.mdx: segmento 1 difere']);
  });
  it('arquivo não rastreado falha', () => {
    const { cwd, dir } = setup();
    fs.writeFileSync(path.join(dir, 'nova.mdx'), 'x\n');
    const errors = checkDir('HEAD', 'content/docs', cwd);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/^content\/docs\/nova\.mdx: status A/);
  });
  it('remoção falha', () => {
    const { cwd, dir } = setup();
    fs.rmSync(path.join(dir, 'outra.mdx'));
    const errors = checkDir('HEAD', 'content/docs', cwd);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/^content\/docs\/outra\.mdx: status D/);
  });
});
