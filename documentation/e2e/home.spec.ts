import { test, expect } from '@playwright/test';

test('cabeçalho da home', async ({ page }) => {
  await page.goto('./');
  const h = page.locator('.home-root header');
  await expect(h.getByRole('link', { name: 'Documentação' })).toHaveAttribute('href', '/advpl-specialist/docs');
  await expect(h.getByRole('link', { name: 'Instalar' })).toHaveAttribute('href', '#instalar');
  await expect(h).toContainText(/★ \d+ no GitHub/);
});

test('home ignora o tema escuro salvo', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('./');
  const bg = await page.evaluate(() => [
    getComputedStyle(document.body).backgroundColor,
    getComputedStyle(document.querySelector('.home-root')!).backgroundColor,
  ]);
  expect(bg).toEqual(['rgb(242, 239, 231)', 'rgb(242, 239, 231)']);
  await expect(page.getByRole('button', { name: /tema|theme/i })).toHaveCount(0);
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
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.locator('#instalar').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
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
  await expect(inst.getByRole('button', { name: 'Copiado' })).toBeVisible();
});

test('nenhum texto promete compilação', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('body')).not.toContainText(/compila de primeira|código validado|verificado/i);
});
