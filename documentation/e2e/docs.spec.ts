import { test, expect } from '@playwright/test';
import { getPluginStats } from '../lib/plugin-stats';

test('cabeçalho das docs mostra logotipo, versão e links no chrome visível', async ({ page }) => {
  await page.goto('docs/comandos/validate');
  // No desktop o cabeçalho móvel (#nd-subnav) fica oculto; o chrome visível é a barra lateral.
  const side = page.locator('#nd-sidebar');
  await expect(side).toBeVisible();
  await expect(side.getByText('advpl-specialist', { exact: true }).first()).toBeVisible();
  await expect(side.getByText(/^v\d+\.\d+\.\d+$/)).toBeVisible();

  // Os links de cabeçalho vêm antes do primeiro separador (<p>) da árvore; sem id/atributo estável no Fumadocs.
  const header = side.locator('xpath=.//a[not(preceding-sibling::p)]');
  const home = header.getByText('Home', { exact: true });
  await expect(home).toBeVisible();
  await expect(home).toHaveAttribute('href', /^\/advpl-specialist\/?$/);

  const news = header.getByText('Novidades', { exact: true });
  await expect(news).toBeVisible();
  await expect(news).toHaveAttribute('href', '/advpl-specialist/docs/changelog');

  const stars = header.filter({ has: page.locator('span[aria-hidden="true"]', { hasText: /^★ \d+$/ }) });
  await expect(stars).toBeVisible();
  await expect(stars).toHaveAttribute('href', 'https://github.com/thalysjuvenal/advpl-specialist');
});

test('link de estrelas tem nome descritivo', async ({ page }) => {
  await page.goto('docs');
  await expect(page.getByRole('link', { name: /^\d+ estrelas no GitHub$/ }).first()).toBeVisible();
});

test('link de estrelas no menu do celular tem área de toque de pelo menos 24px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('docs');
  await page.getByRole('button', { name: 'Open Sidebar' }).click();
  const stars = page.getByRole('link', { name: /^\d+ estrelas no GitHub$/ }).filter({ visible: true }).first();
  await expect(stars).toBeVisible();
  const box = await stars.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(24);
});

test('docs abrem no tema escuro com destaque teal', async ({ page }) => {
  await page.goto('docs');
  await expect(page.locator('html')).toHaveClass(/dark/);
  const primary = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--color-fd-primary').trim().toLowerCase(),
  );
  expect(primary).toBe('#2dd4bf');
});

test('código não usa ligaduras', async ({ page }) => {
  await page.goto('docs/comandos/validate');
  const lig = await page.locator('pre code').first().evaluate((el) => getComputedStyle(el).fontVariantLigatures);
  expect(lig).toBe('none');
});

test('títulos usam a fonte de display (Inter Tight via --font-display)', async ({ page }) => {
  await page.goto('docs/comandos/validate');
  // next/font gera nomes com hash; compara com a primeira família da variável
  const [h1, display] = await page.locator('h1').first().evaluate((el) => [
    getComputedStyle(el).fontFamily,
    getComputedStyle(document.documentElement).getPropertyValue('--font-display'),
  ]);
  const first = display.split(',')[0].trim().replace(/['"]/g, '');
  expect(first.length).toBeGreaterThan(0);
  expect(h1.replace(/['"]/g, '')).toContain(first);
});

test('barra lateral sem grupos repetidos e na ordem nova', async ({ page }) => {
  const { commands, agents, skills } = getPluginStats();
  await page.goto('docs');
  const side = page.locator('#nd-sidebar');
  for (const g of ['Começar', 'Comandos', 'Agentes', 'Skills', 'Referência', 'Processos de negócio', 'Projeto']) {
    await expect(side.getByText(g, { exact: false }).first()).toBeVisible();
  }
  await expect(side.getByRole('button', { name: /^Comandos$/ })).toHaveCount(0);
  await expect(side.locator('[data-count]')).toHaveText([String(commands), String(agents), String(skills)]);
  await expect(side.getByRole('link', { name: 'Visão geral' })).toBeVisible();
  // Entradas da árvore: depois do primeiro separador. Novidades existe também no cabeçalho (2 no total).
  const tree = side.locator('xpath=.//a[preceding-sibling::p]');
  await expect(side.getByRole('link', { name: 'Novidades' })).toHaveCount(2);
  const news = tree.getByText('Novidades', { exact: true });
  await expect(news).toBeVisible();
  await expect(news).toHaveAttribute('href', '/advpl-specialist/docs/changelog');
  const contrib = tree.getByText('Como contribuir', { exact: true });
  await expect(contrib).toBeVisible();
  await expect(contrib).toHaveAttribute('href', '/advpl-specialist/docs/contribuicao');
});

test('selos do índice ficam lado a lado', async ({ page }) => {
  await page.goto('docs');
  const tops = await page
    .locator('article img[src*="shields.io"]')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(tops.length).toBeGreaterThan(0);
  expect(new Set(tops).size).toBe(1);
});

test('página de comando usa o cartão e o aviso', async ({ page }) => {
  await page.goto('docs/comandos/validate');
  const card = page.locator('[data-command]');
  await expect(card).toHaveCount(1);
  await expect(card.locator('[data-tag]')).toHaveText(['somente leitura']);
  await expect(page.locator('[data-compile-pending]')).toHaveCount(1);
  await expect(page.locator('[data-before-after]').getByRole('tab', { name: 'Diferença' })).toBeVisible();
});

test('todas as 16 páginas de comando têm o cartão', async ({ page }) => {
  for (const c of ['advpr','changelog','diagnose','docs','document','explain','generate','migrate','process','refactor','review','smartview','smartx','sxgen','test','validate']) {
    await page.goto(`docs/comandos/${c}`);
    await expect(page.locator('[data-command]'), c).toHaveCount(1);
  }
});

test('aviso de compilação pendente nas páginas generate e refactor', async ({ page }) => {
  for (const c of ['generate', 'refactor']) {
    await page.goto(`docs/comandos/${c}`);
    await expect(page.locator('[data-compile-pending]'), c).toHaveCount(1);
  }
});

test('docs não carregam código da home (gsap, lenis) nem pré-carregam a home', async ({ page }) => {
  const urls: string[] = [];
  page.on('response', (r) => { if (/\.(js|css)(\?|$)/.test(r.url()) || r.url().includes('/advpl-specialist/__next')) urls.push(r.url()); });
  await page.goto('docs/comandos/validate');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => new Promise<void>((resolve) => {
    // dois ciclos ociosos: dão ao Next a chance de disparar o prefetch antes da asserção negativa
    requestIdleCallback(() => requestIdleCallback(() => resolve()));
  }));
  await page.waitForLoadState('networkidle');
  const bodies = await Promise.all(
    urls.filter((u) => /\.js(\?|$)/.test(u)).map(async (u) => (await (await page.request.get(u)).text())),
  );
  expect(bodies.some((b) => /ScrollTrigger|lenis/i.test(b))).toBe(false);
  const css = await Promise.all(urls.filter((u) => /\.css(\?|$)/.test(u)).map(async (u) => (await page.request.get(u)).text()));
  expect(css.some((c) => /\.home-hero|\.home-bento|\.lenis/.test(c))).toBe(false);
  expect(urls.some((u) => /advpl-specialist\/__next\.__PAGE__|advpl-specialist\/__next\._(tree|full)/.test(u) && !u.includes('/docs/'))).toBe(false);
});

test('stats.json traz os mesmos números da og:description', async ({ page, request }) => {
  const res = await request.get('stats.json');
  expect(res.ok()).toBe(true);
  const s = await res.json();
  await page.goto('./');
  const desc = await page.locator('meta[property="og:description"]').getAttribute('content');
  expect(desc).toContain(`${s.commands} comandos, ${s.agents} agentes, ${s.skills} skills`);
  expect(s.lintRules).toBeGreaterThan(0);
});
