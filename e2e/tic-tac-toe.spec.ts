import { expect, test } from '@playwright/test';

/*
 * The tic-tac-toe game under the contact form: Alex's ClojureScript game,
 * mounted straight into the page (built by bin/build-tic-tac-toe). The
 * game's own class names are what this site styles, so this also catches a
 * change in the game that would break that.
 */

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // Jump straight there. From the top of the page the hero's mandatory
  // snapping would pull a jump back into the hero, so it is switched off
  // first; past the hero, the hero's script keeps it off.
  await page.evaluate(() => {
    document.documentElement.removeAttribute('data-hero-snap');
    document.getElementById('tic-tac-toe')?.scrollIntoView({ behavior: 'instant' });
  });
});

test('loads the game when the section comes into view, and plays against the computer', async ({ page }) => {
  const game = page.locator('#tic-tac-toe [data-ttt]');
  await game.getByRole('button', { name: 'Human vs Computer (Human plays first)' }).click();
  await game.getByRole('button', { name: /3x3/ }).click();
  await game.getByRole('button', { name: 'Easy' }).click();

  await game.locator('#index-4').click();
  await expect(game.locator('#index-4')).toHaveText('X');
  // The computer answers with an O somewhere else.
  await expect(game.locator('.board-square', { hasText: 'O' })).toHaveCount(1);
});

test('Reset goes back to the first screen in the middle of a game', async ({ page }) => {
  const game = page.locator('#tic-tac-toe [data-ttt]');
  await game.getByRole('button', { name: 'Human vs Human' }).click();
  await game.getByRole('button', { name: /3x3/ }).click();
  await game.locator('#index-0').click();

  await game.getByRole('button', { name: 'Reset' }).click();
  await expect(game.getByRole('button', { name: 'Human vs Human' })).toBeVisible();
  await expect(game.getByRole('button', { name: 'Reset' })).toHaveCount(0);
});

test('the game no longer appears among the project cards', async ({ page }) => {
  await expect(page.locator('#work h3', { hasText: /Tic-Tac-Toe/i })).toHaveCount(0);
});
