import { expect, test } from '@playwright/test';

/*
 * A project's demo video plays in a modal on the page, as it did on the old
 * site, instead of sending the visitor off to YouTube.
 */

test('"Watch demo" plays the video in a modal, and closing it stops the video', async ({ page }) => {
  await page.goto('/');
  const watch = page.getByRole('link', { name: /Watch demo/ });
  await watch.scrollIntoViewIfNeeded();
  await watch.click();

  const modal = page.getByRole('dialog', { name: /Clean Coders. Odyssey/ });
  await expect(modal).toBeVisible();
  await expect(modal.locator('iframe')).toHaveAttribute('src', /youtube-nocookie\.com\/embed\/fFAGSLOcbxk/);
  expect(page.url()).not.toContain('youtu');

  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  // An iframe left loaded would keep playing the sound in the background.
  await expect(page.locator('dialog iframe')).toHaveCount(0);
});

test('the screenshot opens the video too, and the close button shuts it', async ({ page }) => {
  await page.goto('/');
  const play = page.getByRole('button', { name: /Play the Clean Coders. Odyssey demo/ });
  await play.scrollIntoViewIfNeeded();
  await play.click();

  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  await modal.getByRole('button', { name: 'Close video' }).click();
  await expect(modal).toBeHidden();
});
