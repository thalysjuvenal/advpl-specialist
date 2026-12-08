import { test, expect } from '@playwright/test';

test('cabeçalho das docs mostra logotipo, versão e links no chrome visível', async ({ page }) => {
  await page.goto('docs/comandos/validate');
  // No desktop o cabeçalho móvel (#nd-subnav) fica oculto; o chrome visível é a barra lateral.
  const side = page.locator('#nd-sidebar');
  await expect(side).toBeVisible();
  await expect(side.getByText('advpl-specialist', { exact: true }).first()).toBeVisible();
  await expect(side.getByText(/^v\d+\.\d+\.\d+$/)).toBeVisible();

  const home = side.getByRole('link', { name: 'Home', exact: true });
  await expect(home).toBeVisible();
  await expect(home).toHaveAttribute('href', /^\/advpl-specialist\/?$/);

  const news = side.getByRole('link', { name: 'Novidades', exact: true });
  await expect(news).toBeVisible();
  await expect(news).toHaveAttribute('href', '/advpl-specialist/docs/changelog');

  const stars = side.getByRole('link', { name: /^★ \d+$/ });
  await expect(stars).toBeVisible();
  await expect(stars).toHaveAttribute('href', 'https://github.com/thalysjuvenal/advpl-specialist');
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
