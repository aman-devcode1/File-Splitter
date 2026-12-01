import { test, expect } from '@playwright/test';

test('JSZip is not downloaded on page load', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r) => requested.push(r.url()));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(requested.filter((u) => /jszip/i.test(u))).toEqual([]);
});

test('no inline scripts remain (CSP-friendly)', async ({ page }) => {
  await page.goto('/');
  const inline = await page.evaluate(() => document.querySelectorAll('script:not([src])').length);
  expect(inline).toBe(0);
});

test('theme is still applied before first paint', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', /^(light|dark)$/);
});