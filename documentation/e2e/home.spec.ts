import { test, expect } from '@playwright/test';

test('cabeçalho da home', async ({ page }) => {
  await page.goto('./');
  const h = page.locator('.home-root header');
  await expect(h.getByRole('link', { name: 'Documentação' })).toHaveAttribute('href', '/advpl-specialist/docs');
  await expect(h.getByRole('link', { name: 'Instalar' })).toHaveAttribute('href', '#instalar');
  await expect(h).toContainText(/★ \d+ no GitHub/);
});

const lerEsquema = (page: import('@playwright/test').Page) => page.evaluate(() => [
  getComputedStyle(document.documentElement).colorScheme,
  getComputedStyle(document.body).colorScheme,
]);

// Garante: rede ociosa (networkidle) e duas leituras seguidas, separadas por dois quadros de animação, ambas claras.
const esperarEsquemaClaro = async (page: import('@playwright/test').Page) => {
  await page.waitForLoadState('networkidle');
  await expect(async () => {
    expect(await lerEsquema(page)).toEqual(['light', 'light']);
    await page.evaluate(() => new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    }));
    expect(await lerEsquema(page)).toEqual(['light', 'light']);
  }).toPass({ timeout: 10_000 });
};

test('home ignora o tema escuro salvo', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('./');
  const bg = await page.evaluate(() => [
    getComputedStyle(document.body).backgroundColor,
    getComputedStyle(document.querySelector('.home-root')!).backgroundColor,
  ]);
  expect(bg).toEqual(['rgb(242, 239, 231)', 'rgb(242, 239, 231)']);
  await esperarEsquemaClaro(page);
  await expect(page.getByRole('button', { name: /tema|theme/i })).toHaveCount(0);
});

test('home mantém color-scheme claro para visitante novo (sem tema salvo)', async ({ page }) => {
  await page.goto('./');
  await esperarEsquemaClaro(page);
});

test('404 mantém color-scheme claro com e sem tema salvo', async ({ page }) => {
  await page.goto('nao-existe');
  await esperarEsquemaClaro(page);
  await page.evaluate(() => localStorage.setItem('theme', 'dark'));
  await page.goto('nao-existe');
  await esperarEsquemaClaro(page);
});

test('rodapé tem o aviso legal acentuado', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('[data-section="footer"]')).toContainText('são produtos e marcas registradas da TOTVS S.A.');
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('sem JavaScript o conteúdo aparece', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('.home-root header')).toBeVisible();
    await expect(page.locator('[data-section="footer"]')).toBeVisible();
    await expect(page.locator('[data-demo-line]').nth(12)).toBeVisible();
  });
});

test.describe('celular 390x844', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('link da documentação visível e sem rolagem horizontal', async ({ page }) => {
    await page.goto('./');
    const link = page.locator('.home-root header').getByRole('link', { name: 'Documentação' });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', '/advpl-specialist/docs');
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    expect(fits).toBe(true);
  });
});

test('topo com título, botões e demo completa no HTML', async ({ page }) => {
  await page.goto('./');
  const hero = page.locator('[data-section="hero"]');
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('A IA que fala ADVPL de verdade.');
  await expect(hero.getByRole('link', { name: 'Ver a documentação' })).toHaveAttribute('href', '/advpl-specialist/docs');
  await expect(hero.locator('[aria-label="advpl-specialist"]')).toBeVisible();
});

test('seções do meio presentes e com links certos', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('[data-section="statement"]')).toContainText('Nada de método inventado');
  await expect(page.locator('[data-section="how"] h3')).toHaveText(['Peça em português.', 'Gera seguindo o TDN.', 'O lint confere.', 'Volta em Windows-1252.']);
  await expect(page.locator('[data-section="capabilities"] a')).toHaveCount(9);
  await expect(page.locator('[data-section="capabilities"] a').first()).toHaveAttribute('href', '/advpl-specialist/docs/comandos/generate');
});

test.describe('movimento reduzido', () => {
  test.use({ reducedMotion: 'reduce' });
  test('movimento reduzido mostra tudo', async ({ page }) => {
    await page.goto('./');
    const lines = page.locator('[data-demo-line]');
    await expect(lines).toHaveCount(13);
    for (const i of [0, 9, 12]) await expect(lines.nth(i)).toBeVisible();
    await expect(lines.nth(9)).toContainText('ADV003');
    await expect(lines.nth(12)).toContainText('Compile no TDS para validar.');
    await expect(page.locator('[data-preloader]')).toHaveCount(0);
    await expect(page.locator('[data-cursor]')).toHaveCount(0);
    const stars = await page.locator('[data-section="community"] [data-count]').first().textContent();
    expect(Number(stars)).toBeGreaterThan(0);
    for (const sec of ['statement', 'how', 'capabilities']) {
      const op = await page.locator(`[data-section="${sec}"] h2, [data-section="${sec}"] p`).first().evaluate(e => getComputedStyle(e).opacity);
      expect(op).toBe('1');
    }
  });
});

test.describe('390px', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('sem rolagem horizontal em 390px', async ({ page }) => {
    await page.goto('./');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('[data-section="how"]').scrollIntoViewIfNeeded();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('#instalar').scrollIntoViewIfNeeded();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('[data-section="how"]').scrollIntoViewIfNeeded();
    const tops = await page.locator('[data-section="how"] [data-step]').evaluateAll(els => els.map(e => e.getBoundingClientRect().top + scrollY));
    for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeGreaterThan(tops[i - 1]);
  });
});

test('comunidade lista os seis contribuidores', async ({ page }) => {
  await page.goto('./');
  const c = page.locator('[data-section="community"]');
  await expect(c.locator('img[src^="https://github.com/"]')).toHaveCount(6);
  await expect(c).toContainText('Henrique Patriota');
  await expect(c).toContainText('DONATTICONSULTORIA');
});

test('instalação tem os dois comandos e o botão copia', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./#instalar');
  const inst = page.locator('#instalar');
  await expect(inst).toContainText('/plugin install advpl-specialist@thalysjuvenal-advpl-specialist');
  await expect(inst).toContainText('npx skills add thalysjuvenal/advpl-specialist');
  await inst.getByRole('button', { name: 'Copiar' }).last().click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('npx skills add thalysjuvenal/advpl-specialist');
  await expect(inst.getByRole('status').filter({ hasText: 'Copiado' })).toHaveCount(1);
});

test('Copiar anuncia o estado num status fora do botão e mantém o nome', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./#instalar');
  const btn = page.locator('[data-section="install"] .home-copy').first();
  const antes = await btn.getAttribute('aria-label');
  await btn.click();
  await expect(page.locator('[data-section="install"] [role="status"]').first()).toHaveText('Copiado');
  expect(await btn.getAttribute('aria-label')).toBe(antes);
  expect(await btn.locator('[aria-live]').count()).toBe(0);
});

test('nenhum texto promete compilação', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('body')).not.toContainText(/compila de primeira|código validado|verificado/i);
});

test('tela de entrada só na primeira visita da sessão', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('[data-preloader]')).toHaveCount(1);
  await expect(page.locator('[data-preloader]')).toHaveCount(0, { timeout: 2500 });
  await page.reload();
  await expect(page.locator('[data-preloader]')).toHaveCount(0);
});

test('clique em "Ver a documentação" leva às docs com cortina', async ({ page }) => {
  await page.goto('./');
  // a cortina dura ~450 ms; um observador registra que ela apareceu (a navegação é client-side, window persiste)
  await page.evaluate(() => new MutationObserver(() => { if (document.querySelector('[data-transition]')) (window as unknown as { __cortina?: boolean }).__cortina = true; }).observe(document.body, { childList: true, subtree: true }));
  await page.locator('[data-section="hero"]').getByRole('link', { name: 'Ver a documentação' }).click();
  await expect(page).toHaveURL(/\/advpl-specialist\/docs$/);
  await expect(page.locator('#nd-sidebar')).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __cortina?: boolean }).__cortina)).toBe(true);
  await expect(page.locator('[data-transition]')).toHaveCount(0);
});

test('ctrl+clique não é interceptado', async ({ page, context }) => {
  await page.goto('./');
  const [popup] = await Promise.all([context.waitForEvent('page'), page.locator('[data-section="hero"]').getByRole('link', { name: 'Ver a documentação' }).click({ modifiers: ['ControlOrMeta'] })]);
  await expect(popup).toHaveURL(/\/docs$/);
});

test('cursor próprio fica visível sobre a comunidade', async ({ page }) => {
  await page.goto('./');
  const sec = page.locator('[data-section="community"]');
  const cursor = page.locator('[data-cursor]');
  await expect(cursor).toHaveCount(1);
  await expect(page.locator('.home-root.has-cursor')).toHaveCount(1);
  await sec.evaluate(e => e.scrollIntoView({ behavior: 'instant', block: 'start' }));
  await expect.poll(async () => (await sec.boundingBox())!.y).toBeLessThan(200);
  await page.mouse.move(300, 300);
  await page.mouse.move(330, 330);
  await expect.poll(() => cursor.evaluate(e => Number(getComputedStyle(e).opacity))).toBeGreaterThan(0);
  expect(await cursor.evaluate(e => getComputedStyle(e).mixBlendMode)).not.toBe('multiply');
});

test('404 estilizada', async ({ page }) => {
  const r = await page.goto('nao-existe');
  expect(r?.status()).toBe(404);
  await expect(page.getByText('Página não encontrada.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Abrir a documentação' })).toHaveAttribute('href', '/advpl-specialist/docs');
});

test('404 tem título próprio', async ({ page }) => {
  await page.goto('nao-existe');
  await expect(page).toHaveTitle('Página não encontrada | advpl-specialist');
});

test('hierarquia de títulos sem saltos (h1 → h2 → h3)', async ({ page }) => {
  await page.goto('./');
  const levels = await page.locator('.home-root h1, .home-root h2, .home-root h3, .home-root h4, .home-root h5, .home-root h6')
    .evaluateAll((els) => els.map((e) => Number(e.tagName.slice(1))));
  expect(levels.length).toBeGreaterThan(3);
  for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
});

test.describe('desktop 1440x900', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test('etapas futuras da seção presa têm opacidade mínima de 0,5', async ({ page }) => {
    await page.goto('./');
    await page.locator('[data-section="how"]').scrollIntoViewIfNeeded();
    await expect.poll(() => page.evaluate(async () => {
      const off = document.querySelector('.home-how.is-pinned .home-step:not(.on)');
      if (!off) return null;
      // espera a transição de opacidade terminar, senão lê um valor intermediário
      await Promise.all(off.getAnimations().map((a) => a.finished));
      return Number(getComputedStyle(off).opacity);
    })).toBeGreaterThanOrEqual(0.5);
  });
  test('link direto para /#instalar chega à seção mesmo com a seção presa', async ({ page }) => {
    await page.goto('./#instalar');
    await expect.poll(
      () => page.evaluate(() => {
        const r = document.querySelector('#instalar')!.getBoundingClientRect();
        return r.top >= -5 && r.top < window.innerHeight;
      }),
      { timeout: 5000 },
    ).toBe(true);
  });
});

test('cada botão Copiar tem nome acessível único e copia exatamente uma linha', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __copiados: string[] };
    w.__copiados = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (t: string) => { w.__copiados.push(t); } },
      configurable: true,
    });
  });
  await page.goto('./');
  const botoes = page.locator('[data-section="install"] .home-copy');
  const n = await botoes.count();
  expect(n).toBe(3);
  const nomes = await botoes.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  expect(new Set(nomes).size).toBe(3);
  for (const nome of nomes) expect(nome).toBeTruthy();
  for (let i = 0; i < n; i++) await botoes.nth(i).click();
  const copiados = await page.evaluate(() => (window as unknown as { __copiados: string[] }).__copiados);
  expect(copiados).toEqual([
    '/plugin marketplace add thalysjuvenal/advpl-specialist',
    '/plugin install advpl-specialist@thalysjuvenal-advpl-specialist',
    'npx skills add thalysjuvenal/advpl-specialist',
  ]);
  for (const c of copiados) expect(c).not.toContain('\n');
});

test('ir às docs durante a contagem não gera erro', async ({ page }) => {
  const erros: string[] = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') erros.push(m.text());
  });
  await page.goto('./');
  await page.locator('[data-stats]').scrollIntoViewIfNeeded();
  await page.getByRole('link', { name: 'Documentação' }).first().click();
  await expect(page).toHaveURL(/\/docs/);
  await page.waitForLoadState('networkidle');
  expect(erros).toEqual([]);
});

test('título usa a fonte local no peso 900', async ({ page }) => {
  await page.goto('./');
  const r = await page.evaluate(async () => {
    await document.fonts.ready;
    const fam = getComputedStyle(document.querySelector('h1')!).fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
    const face = [...document.fonts].find((f) => f.family.replace(/^["']|["']$/g, '') === fam);
    return { fam, status: face?.status, weight: face?.weight, loaded: [...document.fonts].filter((f) => f.status === 'loaded').length };
  });
  expect(r.status, JSON.stringify(r)).toBe('loaded');
  expect(r.weight).toBe('400 900');
  expect(r.loaded).toBeGreaterThanOrEqual(3);
});
