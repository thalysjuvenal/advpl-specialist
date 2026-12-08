import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkLinks } from './check-links.mjs';

function fixture(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'links-'));
  for (const [name, content] of Object.entries(files)) {
    const full = path.join(dir, name);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
  return dir;
}

describe('checkLinks', () => {
  it('acha página e âncora inexistentes e recurso sem basePath', async () => {
    const out = fixture({
      'index.html': '<a href="/advpl-specialist/docs/x">x</a><a href="/advpl-specialist/docs/y#instalação">y</a><img src="/fonts/a.woff2">',
      'docs/y.html': '<h2 id="instalacao">I</h2>',
    });
    expect((await checkLinks(out, '/advpl-specialist')).map((e) => e.reason).sort()).toEqual(['missing-anchor', 'missing-base', 'missing-page']);
  });
  it('aceita âncora com acento codificada', async () => {
    const out = fixture({ 'index.html': '<a href="/advpl-specialist/docs/y#instala%C3%A7%C3%A3o">y</a>', 'docs/y.html': '<h2 id="instalação">I</h2>' });
    expect(await checkLinks(out, '/advpl-specialist')).toEqual([]);
  });
  it('ignora externos, mailto, data e JSON escapado em script', async () => {
    const out = fixture({
      'index.html':
        '<a href="https://x.com">a</a><a href="mailto:a@b.c">m</a><img src="data:image/png;base64,AA"><script>self.__next_f.push([1,"{\\"href\\":\\"/nada\\"}"])</script>',
    });
    expect(await checkLinks(out, '/advpl-specialist')).toEqual([]);
  });
  it('resolve X/index.html, #frag na mesma página, querystring e &amp;', async () => {
    const out = fixture({
      'index.html': '<a href="/advpl-specialist/docs?a=1&amp;b=2">d</a><a href="#top">t</a><div id="top"></div>',
      'docs/index.html': '<p>d</p>',
    });
    expect(await checkLinks(out, '/advpl-specialist')).toEqual([]);
  });
  it('href relativo resolve contra a URL da própria página', async () => {
    const out = fixture({
      'docs/a.html': '<a href="b">b</a><a href="../c#k">c</a>',
      'docs/b.html': '',
      'c.html': '<i id="k"></i>',
    });
    expect(await checkLinks(out, '/advpl-specialist')).toEqual([]);
  });
  it('acusa recurso sem basePath', async () => {
    const out = fixture({ 'index.html': '<link rel="icon" href="/favicon.ico"><img src="/img/a.png"><a href="/advpl-specialist/">ok</a>' });
    const errors = await checkLinks(out, '/advpl-specialist');
    expect(errors.map((e) => [e.href, e.reason])).toEqual([
      ['/favicon.ico', 'missing-base'],
      ['/img/a.png', 'missing-base'],
    ]);
  });
});
