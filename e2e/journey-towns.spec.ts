import { expect, test, type Page } from '@playwright/test';

/*
 * The town dots on the contour backdrop belong to the About story: they show
 * while the reader is in it, and go away again above or below it.
 */

const scrollTo = (page: Page, sel: string, block: ScrollLogicalPosition) =>
  page.evaluate(
    ([s, b]) => {
      document.documentElement.removeAttribute('data-hero-snap');
      document.querySelector(s)!.scrollIntoView({ behavior: 'instant', block: b as ScrollLogicalPosition });
    },
    [sel, block],
  );
const townsOn = (page: Page) => page.locator('.town.is-on').count();

test('town dots show only while the About story is on screen', async ({ page }) => {
  await page.goto('/');
  await scrollTo(page, '#toolkit', 'start');
  await expect.poll(() => townsOn(page)).toBe(0);

  await scrollTo(page, '[data-stop]', 'center');
  await expect.poll(() => townsOn(page)).toBeGreaterThan(0);

  await scrollTo(page, '#process', 'end');
  await expect.poll(() => townsOn(page)).toBe(0);

  await scrollTo(page, '[data-stop]:last-of-type', 'center');
  await expect.poll(() => townsOn(page)).toBeGreaterThan(0);

  await scrollTo(page, '#toolkit', 'start');
  await expect.poll(() => townsOn(page)).toBe(0);
});
