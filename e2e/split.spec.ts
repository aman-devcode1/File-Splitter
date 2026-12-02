import { test, expect } from '@playwright/test';

test('page loads with the main sections', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#choose')).toBeVisible();
  await expect(page.locator('#dropzone')).toBeVisible();
});

test('theme toggle switches the theme and saves the choice', async ({ page }) => {
  // The hero boxes float and the bulb pulses, so the button keeps moving.
  // Reduced motion stops those animations; the site already respects this setting.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const html = page.locator('html');
  const before = (await html.getAttribute('data-theme')) ?? '';
  await page.locator('#themeToggle').click();
  await expect(html).not.toHaveAttribute('data-theme', before);
  const after = await html.getAttribute('data-theme');
  expect(await page.evaluate(() => localStorage.getItem('fs-theme'))).toBe(after);
});

test('mobile menu opens and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.locator('#navToggle');
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('choosing a file shows its name', async ({ page }) => {
  await page.goto('/');
  // Path is relative to the project root, where `npm run test:e2e` runs.
  await page.locator('#picker').setInputFiles('e2e/fixtures/notes.txt');
  await expect(page.locator('#fname')).toHaveText('notes.txt');
});

test('no horizontal scroll on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});