import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type * as PageTree from 'fumadocs-core/page-tree';
import { withSeparatorCounts } from './sidebar-tree';

describe('withSeparatorCounts', () => {
  it('acrescenta a contagem aos separadores conhecidos', () => {
    const tree = {
      name: 'r',
      children: [
        { type: 'separator', name: 'Comandos' },
        { type: 'page', name: '/generate', url: '/docs/comandos/generate' },
        { type: 'separator', name: 'Começar' },
      ],
    } as PageTree.Root;
    const out = withSeparatorCounts(tree, { Comandos: 16 });
    expect(renderToStaticMarkup(<>{out.children[0].name}</>)).toBe('Comandos <span data-count="">16</span>');
    expect(out.children[2].name).toBe('Começar');
    expect(tree.children[0].name).toBe('Comandos');
  });

  it('desce em pastas', () => {
    const tree = {
      name: 'r',
      children: [{ type: 'folder', name: 'f', children: [{ type: 'separator', name: 'Agentes' }] }],
    } as PageTree.Root;
    const out = withSeparatorCounts(tree, { Agentes: 10 });
    const folder = out.children[0] as PageTree.Folder;
    expect(renderToStaticMarkup(<>{folder.children[0].name}</>)).toContain('data-count');
  });
});
