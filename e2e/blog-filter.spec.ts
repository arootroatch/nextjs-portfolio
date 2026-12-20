import { expect, test } from '@playwright/test';

/*
 * The blog archive's tag filter. Locks out a formatter splitting
 * `return <TagChip …/>` across lines, which made every tag chip render as
 * nothing: only "Any" under Tools, and an empty Topics row.
 */

test('the archive lists tool and topic chips', async ({ page }) => {
  await page.goto('/blog');
  const tagChips = (group: string) =>
    page.locator(`nav[aria-labelledby="filter-${group}"] a.chip:not([data-tag-all])`);
  await expect(tagChips('Tools').first()).toBeVisible();
  await expect(tagChips('Topics').first()).toBeVisible();
});
