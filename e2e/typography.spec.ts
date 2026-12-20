import { expect, test, type Page } from '@playwright/test';

/*
 * The type system: Syne Mono for display and labels, Inter for reading,
 * JetBrains Mono only inside code, Architects Daughter for margin notes.
 * Syne Mono ships a single regular face, so any bold or italic on it is
 * synthesized by the browser and looks smeared.
 */

const PAGES = ['/', '/blog', '/blog/adding-clojurescript-to-a-clojure-speclj-project-part-1'];

type Styled = { tag: string; text: string; family: string; weight: string; style: string };

const styledText = (page: Page) =>
  page.evaluate(() => {
    const out: Styled[] = [];
    for (const el of document.querySelectorAll('body *')) {
      const own = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
      if (!own) continue;
      const cs = getComputedStyle(el);
      out.push({
        tag: el.tagName.toLowerCase(),
        text: el.textContent!.trim().slice(0, 40),
        family: cs.fontFamily,
        weight: cs.fontWeight,
        style: cs.fontStyle,
      });
    }
    return out;
  });

// The business card has room for two voices: Syne Mono and the hand.
// Inter is for website copy.
test('the business card uses only Syne Mono and Architects Daughter', async ({ page }) => {
  await page.goto('/print');
  const families = new Set((await styledText(page)).map((s) => s.family.split(',')[0].replace(/"/g, '').trim()));
  expect([...families].sort()).toEqual(['Architects Daughter', 'Syne Mono']);
});

// Architects Daughter has no fraction glyphs: "1¼″" rendered as "14″".
test('hand-lettered notes avoid characters the face lacks', async ({ page }) => {
  await page.goto('/');
  const missing = (await styledText(page)).filter(
    (s) => s.family.startsWith('"Architects Daughter"') && /[¼½¾⅛⅜⅝⅞]/.test(s.text),
  );
  expect(missing).toEqual([]);
});

for (const path of PAGES) {
  test.describe(path, () => {
    test('uses no fonts outside the type system', async ({ page }) => {
      await page.goto(path);
      const families = new Set((await styledText(page)).map((s) => s.family.split(',')[0].replace(/"/g, '').trim()));
      const allowed = ['Syne Mono', 'Inter Variable', 'JetBrains Mono Variable', 'Architects Daughter'];
      expect([...families].filter((f) => !allowed.includes(f))).toEqual([]);
    });

    test('never fakes bold or italic Syne Mono', async ({ page }) => {
      await page.goto(path);
      const faked = (await styledText(page)).filter(
        (s) => s.family.startsWith('"Syne Mono"') && (Number(s.weight) > 400 || s.style !== 'normal'),
      );
      expect(faked).toEqual([]);
    });

    test('keeps JetBrains Mono inside code', async ({ page }) => {
      await page.goto(path);
      const stray = await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((el) => getComputedStyle(el).fontFamily.startsWith('"JetBrains Mono'))
          .filter((el) => !el.closest('code, pre'))
          .map((el) => el.tagName),
      );
      expect(stray).toEqual([]);
    });
  });
}
