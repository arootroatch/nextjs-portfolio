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
// Scroll distance from the photo stop to the pitch stop.
const runLength = (page: Page) =>
  page.locator('.hero-stop-pitch').evaluate((el) => Math.round((el as HTMLElement).offsetTop));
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
// snaps to whichever stop is nearest where it ends, so `fraction` of the gap
// between stops (the run to the pitch unless `gap` says otherwise) above 0.5
// moves on and below 0.5 springs back (in Chromium).
const wheel = async (page: Page, fraction: number, gap?: number) => {
  await page.mouse.move(100, 300);
  await page.mouse.wheel(0, Math.round((gap ?? (await runLength(page))) * fraction));
};

const open = async (page: Page, path = '/') => {
  await page.goto(path);
  await expect.poll(() => stage(page)).not.toBeNull();
};

// Whatever stop the page rests on, the scene must be showing that stop.
const expectSettledConsistently = async (page: Page) => {
  const run = await runLength(page);
  let y = -1;
  await expect
    .poll(async () => {
      y = await scrollY(page);
      return Math.min(Math.abs(y), Math.abs(y - run));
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
    await expectAt(page, await runLength(page));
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
    const run = await runLength(page);
    // Partway there: the tint is on its way, the caption hasn't moved.
    await holdAt(page, Math.round(run * 0.6));
    await expect.poll(() => stage(page)).toBe('leaving');
    await expect.poll(() => tintOpacity(page)).toBeGreaterThan(0.5);
    await expect(page.locator('.hero-name')).toHaveCSS('transform', 'none');
    expect(await captionOpacity(page)).toBe(1);
    expect(await pitchOpacity(page)).toBe(0);
    expect(await throws(page)).toBe(0);
    // Landed: now the throw plays, and the pitch follows it in.
    await holdAt(page, run);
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
    const run = await runLength(page);
    await holdAt(page, Math.round(run * 0.6));
    await expect.poll(() => stage(page)).toBe('leaving');
    await holdAt(page, 0);
    await expect.poll(() => stage(page)).toBe('photo');
    await page.waitForTimeout(500);
    expect(await throws(page)).toBe(0);
    await expect.poll(() => tintOpacity(page)).toBe(0);
  });

  test('short of halfway, the photo stays uncovered; past halfway back up, the pitch stays', async ({ page }) => {
    // Halfway is where a let-go flips between springing back and moving on,
    // so the screen must not show the other stop before it.
    await open(page);
    const run = await runLength(page);
    await holdAt(page, Math.round(run * 0.4));
    await page.waitForTimeout(500);
    expect(await stage(page)).toBe('photo');
    expect(await tintOpacity(page)).toBe(0);
    await holdAt(page, run);
    await expect.poll(() => stage(page)).toBe('pitch');
    await holdAt(page, Math.round(run * 0.6));
    await page.waitForTimeout(300);
    expect(await stage(page)).toBe('pitch');
  });

  test('a bounce past the pitch and back keeps the pitch showing', async ({ page }) => {
    await open(page);
    const run = await runLength(page);
    await holdAt(page, run);
    await expect.poll(() => stage(page)).toBe('pitch');
    await holdAt(page, Math.round(run * 1.5));
    await holdAt(page, run);
    await page.waitForTimeout(300);
    expect(await stage(page)).toBe('pitch');
  });

  test('a hesitant scroll back up from the pitch leaves the pitch showing', async ({ page }) => {
    await open(page);
    await wheel(page, 0.6);
    await expectAt(page, await runLength(page));
    await wheel(page, -0.35);
    await expectSettledConsistently(page);
  });

  test('scrolling back up returns to the photo', async ({ page }) => {
    await open(page);
    await wheel(page, 0.6);
    await expectAt(page, await runLength(page));
    await wheel(page, -0.6);
    await expectAt(page, 0);
    await expect.poll(() => stage(page)).toBe('photo');
    await expect.poll(() => captionOpacity(page)).toBe(1);
  });

  test('scrolls freely once past the pitch, and snaps again on the way back', async ({ page }) => {
    await open(page);
    const h = await stageHeight(page);
    const run = await runLength(page);
    await wheel(page, 0.6);
    await expectAt(page, run);
    // A small scroll down from the pitch is not pulled back to it.
    await expect.poll(() => snapping(page)).toBe(false);
    await wheel(page, 0.3, h);
    await expect.poll(() => scrollY(page)).toBeGreaterThan(run + 0.2 * h);
    await expect.poll(() => snapping(page)).toBe(false);
    await page.waitForTimeout(600);
    const rested = await scrollY(page);
    expect(rested).toBeGreaterThan(run + 0.2 * h);
    // Back up into the scene: it lands on a stop and shows that stop.
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), run + 10);
    await wheel(page, -0.6);
    await expectAt(page, 0);
    await expect.poll(() => snapping(page)).toBe(true);
    await expect.poll(() => stage(page)).toBe('photo');
  });

  test('a trackpad swipe\'s trailing momentum stays on the pitch', async ({ page }) => {
    // macOS keeps sending fading wheel events for a second or so after a
    // swipe, long after the snap has stopped the page on the pitch.
    await open(page);
    const run = await runLength(page);
    await page.mouse.move(100, 300);
    await page.mouse.wheel(0, run * 2);
    // About a frame apart, as a trackpad sends them. (Spaced out past the
    // scene's 300ms rest wait, they would be separate gestures.)
    for (let delta = 60; delta > 2; delta *= 0.9) {
      await page.waitForTimeout(16);
      await page.mouse.wheel(0, Math.round(delta));
    }
    await page.waitForTimeout(600);
    await expectAt(page, run);
    await expect.poll(() => stage(page)).toBe('pitch');
  });

    test('a second toss right after landing on the pitch goes on down', async ({ page }) => {
    await open(page);
    const run = await runLength(page);
    const h = await stageHeight(page);
    await page.mouse.move(100, 300);
    const toss = async (from: number) => {
      // A trackpad swipe: deltas ramp up, then fade out as momentum.
      for (const delta of [2, 6, 14, 30, 60]) {
        await page.mouse.wheel(0, delta);
        await page.waitForTimeout(16);
      }
      for (let delta = from; delta > 2; delta *= 0.9) {
        await page.mouse.wheel(0, Math.round(delta));
        await page.waitForTimeout(16);
      }
    };
    await toss(60);
    await expectAt(page, run);
    // Tossed again before the first toss's momentum has died down.
    await toss(60);
    await page.waitForTimeout(600);
    expect(await scrollY(page)).toBeGreaterThan(run + 0.2 * h);
  });

    test('a fling from the photo stops on the pitch', async ({ page }) => {
    await open(page);
    await wheel(page, 3);
    await expectAt(page, await runLength(page));
    await page.waitForTimeout(500);
    await expectAt(page, await runLength(page));
    await expect.poll(() => stage(page)).toBe('pitch');
  });

  test('a reload on the pitch comes back to the pitch', async ({ page }) => {
    await open(page);
    await wheel(page, 0.6);
    await expectAt(page, await runLength(page));
    await page.reload();
    await expectSettledConsistently(page);
  });

  test('a link from the photo to a section further down gets there', async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      const link = Object.assign(document.createElement('a'), { href: '#contact', id: 'to-contact', textContent: 'Contact' });
      link.style.cssText = 'position: fixed; top: 50%; left: 1rem; z-index: 999;';
      document.body.append(link);
    });
    await page.click('#to-contact');
    await expect
      .poll(() => page.locator('#contact').evaluate((el) => Math.abs(el.getBoundingClientRect().top) < 200))
      .toBe(true);
    await expect.poll(() => snapping(page)).toBe(false);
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
      const run = await runLength(page);
      await swipe(page, { x: 200, y: 600 }, -Math.round(run * 0.35));
      await expectSettledConsistently(page);
    });

    test('a long drag lands on the pitch, and a short drag back up stays there', async ({ page }) => {
      await open(page);
      const run = await runLength(page);
      await swipe(page, { x: 200, y: 650 }, -Math.round(run * 0.75));
      await expectAt(page, run);
      await expect.poll(() => stage(page)).toBe('pitch');
      await swipe(page, { x: 200, y: 200 }, Math.round(run * 0.35));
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
