import { expect, test } from '@playwright/test';

/*
 * One glow per page follows the pointer: its center is set on the root, and
 * the backdrop and every raised card draw it pinned to the window, so the
 * cards show the same glow passing over them. It goes home (50% 30%) when the
 * pointer leaves the window.
 */

const center = (page: import('@playwright/test').Page) =>
  page.evaluate(() => ['--page-glow-x', '--page-glow-y'].map((p) => parseFloat(document.documentElement.style.getPropertyValue(p))));

for (const path of ['/', '/blog']) {
  test(`the page glow follows the pointer on ${path}`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'no hovering pointer on phones');
    await page.goto(path);
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width * 0.9, height * 0.8);
    await page.mouse.move(width * 0.9 + 1, height * 0.8);
    await expect.poll(async () => {
      const [x, y] = await center(page);
      return x > 85 && y > 75;
    }).toBe(true);

    await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerleave')));
    await expect.poll(() => center(page)).toEqual([NaN, NaN]);
  });
}

test('raised cards draw the page glow pinned to the window', async ({ page }) => {
  await page.goto('/');
  for (const card of ['.contact-form', '#tic-tac-toe [data-ttt]', '.service', '.quote']) {
    const attachment = await page.locator(card).first().evaluate((e) => getComputedStyle(e).backgroundAttachment);
    expect(attachment.split(',')[0].trim(), card).toBe('fixed');
  }
});
