import { expect, test, type Page } from '@playwright/test';
import { swipe } from './support';

/*
 * The home page's opening scene: a photo stop, then a pitch stop, with
 * mandatory snapping only while inside it. The bugs these lock out were all
 * the shown stage disagreeing with where the page actually was.
 */

const stage = (page: Page) => page.locator('html').getAttribute('data-hero');
const snapping = (page: Page) => page.evaluate(() => document.documentElement.hasAttribute('data-hero-snap'));
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
const stageHeight = (page: Page) =>
  page.locator('.hero-stage').evaluate((el) => Math.round(el.getBoundingClientRect().height));
const captionOpacity = (page: Page) =>
  page.locator('.hero-name').evaluate((el) => Number(getComputedStyle(el).opacity));
const tintOpacity = (page: Page) =>
  page.locator('.terrain-tint').evaluate((el) => Number(getComputedStyle(el).opacity));
// Counts transform transitions started on the caption, i.e. throws begun.
const countThrows = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { throws: number };
    w.throws = 0;
    document.querySelector('.hero-name')!.addEventListener('transitionrun', (e) => {
      if ((e as TransitionEvent).propertyName === 'transform') w.throws++;
    });
  });
const throws = (page: Page) => page.evaluate(() => (window as unknown as { throws: number }).throws);
// Holds the page anywhere, with snapping overridden, to inspect a moment mid-swipe.
const holdAt = (page: Page, y: number) =>
  page.evaluate((top) => {
    document.documentElement.style.scrollSnapType = 'none';
    window.scrollTo({ top, behavior: 'instant' });
  }, y);
const pitchOpacity = (page: Page) =>
  page.locator('.hero-pitch').evaluate((el) => Number(getComputedStyle(el).opacity));

// Within a pixel of a stop: fractional pixel ratios land a pixel either side.
const expectAt = (page: Page, y: number) =>
  expect.poll(async () => Math.abs((await scrollY(page)) - y)).toBeLessThanOrEqual(1);

// A scroll gesture is what snapping responds to. Playwright's synthetic wheel
// snaps to whichever stop is nearest where it ends, so `fraction` of a stage
// height above 0.5 moves on and below 0.5 springs back (in Chromium).
const wheel = async (page: Page, fraction: number) => {
  await page.mouse.move(100, 300);
  await page.mouse.wheel(0, Math.round((await stageHeight(page)) * fraction));
};

const open = async (page: Page, path = '/') => {
  await page.goto(path);
  await expect.poll(() => stage(page)).not.toBeNull();
};

// Whatever stop the page rests on, the scene must be showing that stop.
const expectSettledConsistently = async (page: Page) => {
  const h = await stageHeight(page);
  let y = -1;
  await expect
    .poll(async () => {
      y = await scrollY(page);
      return Math.min(Math.abs(y), Math.abs(y - h));
    })
    .toBeLessThanOrEqual(1);
  await expect.poll(() => stage(page)).toBe(Math.abs(y) <= 1 ? 'photo' : 'pitch');
};

test.describe('hero scene', () => {
  test('opens on the photo and leaves the caption up to be read', async ({ page }) => {
    await open(page);
    await expect.poll(() => stage(page)).toBe('photo');
    expect(await snapping(page)).toBe(true);
    // Nothing plays by itself after load.
    await page.waitForTimeout(2000);
    expect(await stage(page)).toBe('photo');
    expect(await captionOpacity(page)).toBe(1);
    expect(await pitchOpacity(page)).toBe(0);
  });

  test('one scroll moves to the pitch and holds there', async ({ page }) => {
    await open(page);
    await wheel(page, 0.6);
    await expectAt(page, await stageHeight(page));
    await expect.poll(() => stage(page)).toBe('pitch');
    await expect.poll(() => pitchOpacity(page)).toBe(1);
    await expect.poll(() => captionOpacity(page)).toBe(0);
  });

  test('the whole pitch fits on its stop', async ({ page }) => {
    await open(page);
    await wheel(page, 0.6);
    await expect.poll(() => stage(page)).toBe('pitch');
    await expect.poll(() => pitchOpacity(page)).toBe(1);
    const overflow = await page.evaluate(() => {
      const last = document.querySelector('.hero-pitch-inner')!.lastElementChild!;
      return Math.round(last.getBoundingClientRect().bottom - window.innerHeight);
    });
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('a hesitant scroll that springs back leaves the photo showing', async ({ page }) => {
    await open(page);
    await wheel(page, 0.35);
    await expectSettledConsistently(page);
  });

  test('heading for the pitch tints the photo at once but holds the throw until landing', async ({ page }) => {
    await open(page);
    await countThrows(page);
    const h = await stageHeight(page);
    // Partway there: the tint is on its way, the caption hasn't moved.
    await holdAt(page, Math.round(h * 0.6));
    await expect.poll(() => stage(page)).toBe('leaving');
    await expect.poll(() => tintOpacity(page)).toBeGreaterThan(0.5);
    await expect(page.locator('.hero-name')).toHaveCSS('transform', 'none');
    expect(await captionOpacity(page)).toBe(1);
    expect(await pitchOpacity(page)).toBe(0);
    expect(await throws(page)).toBe(0);
    // Landed: now the throw plays, and the pitch follows it in.
    await holdAt(page, h);
    await expect.poll(() => stage(page)).toBe('pitch');
    await expect.poll(() => throws(page)).toBe(1);
    await expect.poll(() => captionOpacity(page)).toBe(0);
    await expect.poll(() => pitchOpacity(page)).toBe(1);
  });

  test('snapping back before landing never starts the throw', async ({ page }) => {
    await open(page);
    await countThrows(page);
    // Held there rather than scrolled: Safari's engine would carry a short
    // scroll on to the pitch instead of springing back.
    const h = await stageHeight(page);
    await holdAt(page, Math.round(h * 0.35));
    await expect.poll(() => stage(page)).toBe('leaving');
    await holdAt(page, 0);
    await expect.poll(() => stage(page)).toBe('photo');
    await page.waitForTimeout(500);
    expect(await throws(page)).toBe(0);
    await expect.poll(() => tintOpacity(page)).toBe(0);
  });

  test('a bounce past the pitch and back keeps the pitch showing', async ({ page }) => {
    await open(page);
    const h = await stageHeight(page);
    await holdAt(page, h);
    await expect.poll(() => stage(page)).toBe('pitch');
    await holdAt(page, Math.round(h * 1.5));
    await holdAt(page, h);
    await page.waitForTimeout(300);
    expect(await stage(page)).toBe('pitch');
  });

  test('a hesitant scroll back up from the pitch leaves the pitch showing', async ({ page }) => {
    await open(page);
    await wheel(page, 0.6);
    await expectAt(page, await stageHeight(page));
    await wheel(page, -0.35);
    await expectSettledConsistently(page);
  });

  test('scrolling back up returns to the photo', async ({ page }) => {
    await open(page);
    await wheel(page, 0.6);
    await expectAt(page, await stageHeight(page));
    await wheel(page, -0.6);
    await expectAt(page, 0);
    await expect.poll(() => stage(page)).toBe('photo');
    await expect.poll(() => captionOpacity(page)).toBe(1);
  });

  test('scrolls freely once past the scene, and snaps again on the way back', async ({ page }) => {
    await open(page);
    const h = await stageHeight(page);
    await wheel(page, 0.6);
    await expectAt(page, h);
    await wheel(page, 0.6);
    await expectAt(page, 2 * h);
    await expect.poll(() => snapping(page)).toBe(false);
    // Free scrolling: a small scroll stays where it ends.
    await wheel(page, 0.3);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(2 * h + 0.2 * h);
    await expect.poll(() => snapping(page)).toBe(false);
    // Back up into the scene: it lands on a stop and shows that stop.
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), 2 * h);
    await wheel(page, -0.6);
    await expectAt(page, h);
    await expect.poll(() => snapping(page)).toBe(true);
    await expect.poll(() => stage(page)).toBe('pitch');
  });

  test('a reload on the pitch comes back to the pitch', async ({ page }) => {
    await open(page);
    await wheel(page, 0.6);
    const h = await stageHeight(page);
    await expectAt(page, h);
    await page.reload();
    await expectSettledConsistently(page);
  });

  test('arriving at a section further down skips the scene', async ({ page }) => {
    await open(page, '/#contact');
    await expect.poll(() => stage(page)).toBe('pitch');
    await expect.poll(() => snapping(page)).toBe(false);
  });

  test.describe('on a phone', () => {
    test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || !isMobile, 'touch is a phone interaction');

    test('a short drag that springs back leaves the photo showing', async ({ page }) => {
      await open(page);
      const h = await stageHeight(page);
      await swipe(page, { x: 200, y: 600 }, -Math.round(h * 0.35));
      await expectSettledConsistently(page);
    });

    test('a long drag lands on the pitch, and a short drag back up stays there', async ({ page }) => {
      await open(page);
      const h = await stageHeight(page);
      await swipe(page, { x: 200, y: 650 }, -Math.round(h * 0.75));
      await expectAt(page, h);
      await expect.poll(() => stage(page)).toBe('pitch');
      await swipe(page, { x: 200, y: 200 }, Math.round(h * 0.35));
      await expectSettledConsistently(page);
    });
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the caption fades in place instead of being tossed', async ({ page }) => {
      await open(page);
      await wheel(page, 0.6);
      await expect.poll(() => stage(page)).toBe('pitch');
      await expect(page.locator('.hero-name')).toHaveCSS('transform', 'none');
      await expect.poll(() => captionOpacity(page)).toBe(0);
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the photo and the pitch simply stack', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.hero-name')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('html')).not.toHaveAttribute('data-hero-snap');
    });
  });
});
