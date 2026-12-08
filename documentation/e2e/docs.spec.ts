import { test, expect } from '@playwright/test';

test('cabeçalho das docs mostra logotipo e versão', async ({ page }) => {
  await page.goto('docs/comandos/validate');
  const header = page.locator('header').first();
  await expect(header).toContainText('advpl-specialist');
  await expect(header).toContainText(/v\d+\.\d+\.\d+/);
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
