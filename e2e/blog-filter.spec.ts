import { expect, test } from '@playwright/test';

/*
 * The blog archive's tag filter. Locks out a formatter splitting
 * `return <TagChip …/>` across lines, which made every tag chip render as
 * nothing: only "Any" under Tools, and an empty Topics row.
 */

test('a tag clicked far down the list brings the controls back just under the header', async ({ page, isMobile }) => {
  test.skip(isMobile, 'tag links in entries are hidden on phones');
  await page.goto('/blog');
  const tag = page.locator('.archive a[href^="/blog/tag/"]:not(.chip)').nth(40);
  await tag.scrollIntoViewIfNeeded();
  await tag.click();
  // Once the smooth scroll stops, the controls sit where the page's
  // scroll-padding puts them: the header plus 1rem.
  const top = () => page.locator('.archive-controls').evaluate((el) => Math.round(el.getBoundingClientRect().top));
  let last = NaN;
  await expect.poll(async () => last === (last = await top()), { intervals: [250] }).toBe(true);
  expect(Math.abs(last - 80)).toBeLessThanOrEqual(2);
});

test('the archive lists tool and topic chips', async ({ page }) => {
  await page.goto('/blog');
  const tagChips = (group: string) =>
    page.locator(`nav[aria-labelledby="filter-${group}"] a.chip:not([data-tag-all])`);
  await expect(tagChips('Tools').first()).toBeVisible();
  await expect(tagChips('Topics').first()).toBeVisible();
});
