import { createElement, Fragment } from 'react';
import type * as PageTree from 'fumadocs-core/page-tree';

function mapNode(node: PageTree.Node, counts: Record<string, number>): PageTree.Node {
  if (node.type === 'separator') {
    const n = typeof node.name === 'string' ? counts[node.name] : undefined;
    if (n === undefined) return node;
    return {
      ...node,
      name: createElement(Fragment, null, node.name, ' ', createElement('span', { 'data-count': '' }, n)),
    };
  }
  if (node.type === 'folder') {
    return { ...node, children: node.children.map((c) => mapNode(c, counts)) };
  }
  return node;
}

/** Devolve uma cópia da árvore com a contagem ao lado dos separadores listados em `counts`. */
export function withSeparatorCounts(tree: PageTree.Root, counts: Record<string, number>): PageTree.Root {
  return { ...tree, children: tree.children.map((c) => mapNode(c, counts)) };
}
