import { test, expect } from '@playwright/test';

// The plant picker's answers carry clause names of very different length. A long
// one must wrap instead of pushing the whole page wider than a phone screen.
for (const width of [320, 393]) {
  test(`field guide fits a ${width} px screen for every plant and place`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const url of ['/field-guide/', '/field-guide/plants/']) {
      await page.goto(url);
      await expect(page.locator('#plant-picker dl dt').first()).toBeVisible();
      const tooWide = await page.evaluate(() => {
        const form = document.querySelector<HTMLFormElement>('#plant-picker')!;
        const place = form.elements.namedItem('place') as HTMLSelectElement;
        const kind = form.elements.namedItem('kind') as HTMLSelectElement;
        const root = document.documentElement;
        const found: string[] = [];
        for (const p of place.options) for (const k of kind.options) {
          place.value = p.value;
          kind.value = k.value;
          form.dispatchEvent(new Event('input', { bubbles: true }));
          if (root.scrollWidth > root.clientWidth + 1) found.push(`${p.value}, ${k.value}`);
        }
        return found;
      });
      expect(tooWide, url).toEqual([]);
    }
  });
}
