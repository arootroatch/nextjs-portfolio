import type { Page } from '@playwright/test';

/**
 * Drags a finger up or down the page in Chromium and lets go. Sent as
 * separate touch events because the one-call `Input.synthesizeScrollGesture`
 * never moves the finger on Linux.
 */
export async function swipe(page: Page, from: { x: number; y: number }, byY: number): Promise<void> {
  const STEPS = 15;
  const touch = await page.context().newCDPSession(page);
  const fingerAt = (step: number) => [{ x: from.x, y: from.y + (byY * step) / STEPS }];
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingerAt(0) });
  for (let step = 1; step <= STEPS; step++) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingerAt(step) });
    await page.waitForTimeout(16);
  }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await touch.detach();
}
