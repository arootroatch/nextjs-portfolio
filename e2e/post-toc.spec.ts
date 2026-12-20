import { expect, test, type Page } from '@playwright/test';

/*
 * The "In this article" sidebar marks the section being read. The observer's
 * first report lists every heading below the line, which once marked the
 * second-to-last section on load.
 */

const POST = '/blog/goodbye-reagent-class-components';
const current = (page: Page) =>
  page.locator('[data-toc-link][aria-current="location"]').allTextContents();

test.skip(({ isMobile }) => isMobile, 'the sidebar is desktop only');

test('marks nothing before the first section is reached', async ({ page }) => {
  await page.goto(POST);
  await page.waitForTimeout(500); // let the observer report
  expect(await current(page)).toEqual([]);
});

test('marks the section its link jumps to', async ({ page }) => {
  await page.goto(POST);
  await page.locator('[data-toc-link]', { hasText: 'Accessing Component Lifecycle' }).click();
  await expect.poll(() => current(page)).toEqual(['Accessing Component Lifecycle Without Classes']);
});
