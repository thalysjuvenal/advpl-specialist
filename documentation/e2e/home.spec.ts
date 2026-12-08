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
