import { expect, test } from '@playwright/test';

/*
 * The glow inside the contact and game cards shows only while the pointer
 * is over the card, and follows it there.
 */

for (const card of ['.contact-form', '#tic-tac-toe [data-ttt]']) {
  test(`the glow in ${card} follows the pointer`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'no hovering pointer on phones');
    await page.goto('/');
    await page.evaluate((sel) => {
      document.documentElement.removeAttribute('data-hero-snap');
      document.querySelector(sel)?.scrollIntoView({ behavior: 'instant', block: 'center' });
    }, card);
    const el = page.locator(card);
    const strength = () => el.evaluate((e) => getComputedStyle(e).getPropertyValue('--glow-strength').trim());
    expect(await strength(), 'no glow before the pointer arrives').toBe('0%');
    const glow = () => el.evaluate((e) => [e.style.getPropertyValue('--glow-x'), e.style.getPropertyValue('--glow-y')].map(parseFloat));

    const box = (await el.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.8);
    await page.mouse.move(box.x + box.width * 0.9 + 1, box.y + box.height * 0.8);
    // Toward the bottom right, well away from where it rests. (Not exact: the
    // contact form grows when hCaptcha loads, moving the card under the pointer.)
    await expect.poll(async () => {
      const [x, y] = await glow();
      return x > 75 && y > 55;
    }).toBe(true);

    await expect.poll(strength, { message: 'shown while the pointer is in the card' }).toBe('100%');

    // Gone once the pointer leaves, so only the card under the pointer glows.
    await page.mouse.move(box.x - 40, box.y - 40);
    await expect.poll(strength).toBe('0%');
  });
}
