import { describe, expect, it } from 'vitest';
import { extractProtected, diffProtected } from './code-integrity.mjs';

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
