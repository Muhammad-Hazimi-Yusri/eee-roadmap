import { test, expect } from '@playwright/test';

// 320 px is the narrowest phone in use, and what a zoomed-in page gets
// (WCAG 1.4.10 Reflow). A page wider than that scrolls sideways.
test.use({ viewport: { width: 320, height: 700 } });

for (const path of ['/', '/roadmaps/', '/about/', '/credits/', '/field-guide/']) {
  test(`${path} fits a 320 px phone`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main, body').first()).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(320);
  });
}
