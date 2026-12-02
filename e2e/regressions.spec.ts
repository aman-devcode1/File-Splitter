import { test, expect } from '@playwright/test';

test.describe('report panel', () => {
  test('is centred on the screen (phone)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.evaluate(() => document.getElementById('reportForm')!.classList.add('is-open'));

    // The panel slides in over about 0.42s, so poll until the position settles.
    await expect
      .poll(async () => {
        const box = await page.locator('#reportForm').boundingBox();
        if (!box) return Number.POSITIVE_INFINITY;
        const cx = box.x + box.width / 2;
        const cy = box.y + box.height / 2;
        return Math.max(Math.abs(cx - 390 / 2), Math.abs(cy - 844 / 2));
      })
      .toBeLessThan(2);
  });

  test('page behind it is inert while it is open', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.getElementById('reportForm')!.classList.add('is-open'));
    await expect(page.locator('main')).toHaveAttribute('inert', '');
    await expect(page.locator('footer')).toHaveAttribute('inert', '');
    await expect(page.locator('.site-header')).toHaveAttribute('inert', '');

    await page.evaluate(() => document.getElementById('reportForm')!.classList.remove('is-open'));
    await expect(page.locator('main')).not.toHaveAttribute('inert', '');
    await expect(page.locator('footer')).not.toHaveAttribute('inert', '');
  });
});

test('mobile header is not animated (no ghost text behind it)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 400));
  const animation = await page.locator('.site-header').evaluate(
    (el) => getComputedStyle(el).animationName,
  );
  expect(animation).toBe('none');
});

test('brand and hamburger sit on one line on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const brand = await page.locator('.brand').boundingBox();
  const toggle = await page.locator('#navToggle').boundingBox();
  expect(brand).not.toBeNull();
  expect(toggle).not.toBeNull();
  const brandMid = brand!.y + brand!.height / 2;
  const toggleMid = toggle!.y + toggle!.height / 2;
  expect(Math.abs(brandMid - toggleMid)).toBeLessThan(4);
  expect(toggle!.x).toBeGreaterThan(brand!.x + brand!.width);
});

test('pulse-green keyframes is defined only once', async ({ page }) => {
  await page.goto('/');
  const count = await page.evaluate(() => {
    let n = 0;
    for (const sheet of Array.from(document.styleSheets)) {
      for (const rule of Array.from(sheet.cssRules)) {
        if (rule instanceof CSSKeyframesRule && rule.name === 'pulse-green') n++;
      }
    }
    return n;
  });
  expect(count).toBe(1);
});