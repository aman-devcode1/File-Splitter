import { test, expect, type Page } from '@playwright/test';

async function activeInside(page: Page, selector: string): Promise<boolean> {
  return page.evaluate((s) => !!document.activeElement?.closest(s), selector);
}

test('opening the report moves focus inside it', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.getElementById('reportForm')!.classList.add('is-open'));
  await expect.poll(() => activeInside(page, '#reportForm')).toBe(true);
});

test('Tab wraps inside the report panel and never escapes', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.getElementById('reportForm')!.classList.add('is-open'));
  await expect.poll(() => activeInside(page, '#reportForm')).toBe(true);

  // Start on the last usable field, so the next Tab must wrap to the first one.
  await page.locator('#reportWithName').focus();
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    expect(await activeInside(page, '#reportForm')).toBe(true);
  }
});

test('closing the report returns focus to the control that opened it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#browse').focus();
  await page.evaluate(() => document.getElementById('reportForm')!.classList.add('is-open'));
  await expect.poll(() => activeInside(page, '#reportForm')).toBe(true);
  await page.evaluate(() => document.getElementById('reportForm')!.classList.remove('is-open'));
  await expect(page.locator('#browse')).toBeFocused();
});

test('Tab wraps inside the mobile menu and never escapes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#navToggle').click();
  await expect(page.locator('#navToggle')).toHaveAttribute('aria-expanded', 'true');

  // Start on the last menu link, so the next Tab must wrap back into the header.
  await page.locator('#navPanel a').last().focus();
  await page.keyboard.press('Tab');
  await expect.poll(() => activeInside(page, '.site-header')).toBe(true);
});

test('opening the report closes the mobile menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#navToggle').click();
  await expect(page.locator('#navToggle')).toHaveAttribute('aria-expanded', 'true');
  await page.evaluate(() => document.getElementById('reportForm')!.classList.add('is-open'));
  await expect(page.locator('#navToggle')).toHaveAttribute('aria-expanded', 'false');
});

test('dim backdrops have no blur on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#navToggle').click();
  const menuBlur = await page.locator('#navBackdrop').evaluate((el) => getComputedStyle(el).backdropFilter);
  expect(menuBlur).toBe('none');
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.getElementById('reportForm')!.classList.add('is-open'));
  const reportBlur = await page.locator('#reportBackdrop').evaluate((el) => getComputedStyle(el).backdropFilter);
  expect(reportBlur).toBe('none');
});

test('report fields can be typed into while the report is open', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.getElementById('reportForm')!.classList.add('is-open'));
  await page.locator('#reportEmail').fill('someone@example.com');
  await expect(page.locator('#reportEmail')).toHaveValue('someone@example.com');
});