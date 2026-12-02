import { test, expect } from '@playwright/test';

const WIDTHS = [320, 360, 373, 390, 414, 480, 600, 768, 1024, 1280];

for (const width of WIDTHS) {
  test(`join diagram fits and is readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');

    const result = await page.evaluate(() => {
      const card = document.querySelector<HTMLElement>('#join .join-sub');
      const diagram = [...document.querySelectorAll<HTMLElement>('#join .join-diagram, #join .jd-stack')]
        .find((el) => el.getBoundingClientRect().width > 0);
      if (!card || !diagram) return null;

      const c = card.getBoundingClientRect();
      const d = diagram.getBoundingClientRect();
      const isStack = diagram.classList.contains('jd-stack');
      const sizes = isStack
        ? [...diagram.querySelectorAll<HTMLElement>('.jd-part, .jd-out strong, .jd-out span')]
            .map((el) => parseFloat(getComputedStyle(el).fontSize))
        : [];

      return {
        isStack,
        diagramInside: d.left >= c.left - 1 && d.right <= c.right + 1,
        cardScrolls: card.scrollWidth > card.clientWidth + 1,
        pageScrolls: document.documentElement.scrollWidth > window.innerWidth + 1,
        minFont: sizes.length ? Math.min(...sizes) : 99,
      };
    });

    expect(result, 'join diagram not found').not.toBeNull();
    expect(result!.diagramInside).toBe(true);
    expect(result!.cardScrolls).toBe(false);
    expect(result!.pageScrolls).toBe(false);
    if (result!.isStack) {
      expect(result!.minFont, 'stacked diagram text too small').toBeGreaterThanOrEqual(13);
    }
  });
}