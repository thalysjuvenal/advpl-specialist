import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Tab } from 'fumadocs-ui/components/tabs';
import { Command } from './command';
import { BeforeAfter } from './before-after';
import { CompilePending } from './compile-pending';

describe('componentes MDX', () => {
  it('Command mostra o bloco e as etiquetas', () => {
    const html = renderToStaticMarkup(<Command tags={['somente leitura', 'agente: code-reviewer']}><pre>x</pre></Command>);
    expect(html).toContain('data-command');
    expect(html.match(/data-tag/g)).toHaveLength(2);
    expect(html).toContain('agente: code-reviewer');
  });
  it('Command sem etiquetas não renderiza a fileira', () => {
    expect(renderToStaticMarkup(<Command><pre>x</pre></Command>)).not.toContain('data-tag');
  });
  it('CompilePending tem o texto padrão', () => {
    const html = renderToStaticMarkup(<CompilePending />);
    expect(html).toContain('Compilação pendente.');
    expect(html).toContain('TDS ou na extensão TOTVS do VS Code');
  });
  it('BeforeAfter usa Antes/Depois por padrão', () => {
    const html = renderToStaticMarkup(<BeforeAfter><Tab value="Antes">a</Tab><Tab value="Depois">b</Tab></BeforeAfter>);
    expect(html).toContain('Antes'); expect(html).toContain('Depois'); expect(html).toContain('data-before-after');
  });
});
