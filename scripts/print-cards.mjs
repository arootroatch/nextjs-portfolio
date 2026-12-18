// Export the business card to print-ready PDFs.
//
//   npm run cards
//
// Starts its own Astro dev server (on 4323, so `npm run dev` can keep
// running), opens each print page in Playwright's Chromium, and saves it as
// a PDF at the page's own @page size (trim + 0.125 in bleed) into
// print-output/. Upload those to Vistaprint, or import them into Canva.
//
// Design the card at http://localhost:4321/print with `npm run dev`.
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const PORT = 4323;
const BASE = `http://localhost:${PORT}`;
const OUT = fileURLToPath(new URL('../print-output/', import.meta.url));
const ASTRO = fileURLToPath(new URL('../node_modules/astro/bin/astro.mjs', import.meta.url));
const PAGES = [
  { path: '/print/card-front', file: 'business-card-front.pdf' },
  { path: '/print/card-front-light', file: 'business-card-front-light.pdf' },
  { path: '/print/card-back', file: 'business-card-back.pdf' },
];

const server = spawn(process.execPath, [ASTRO, 'dev', '--port', String(PORT), '--ignore-lock'], {
  stdio: ['ignore', 'ignore', 'inherit'],
});
const stop = () => server.exitCode === null && server.kill();
process.on('exit', stop);
process.on('SIGINT', () => process.exit(130));

async function waitForServer(timeoutMs = 60_000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if (server.exitCode !== null) throw new Error('astro dev exited early');
    try {
      const res = await fetch(`${BASE}${PAGES[0].path}`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`astro dev did not answer on ${BASE} within ${timeoutMs / 1000}s`);
}

try {
  await waitForServer();
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.emulateMedia({ media: 'print' });
    for (const { path, file } of PAGES) {
      await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
      // Fonts and the photo must be in before the page is printed.
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
      });
      await page.pdf({ path: OUT + file, preferCSSPageSize: true, printBackground: true });
      console.log(`saved print-output/${file}`);
    }
  } finally {
    await browser.close();
  }
} finally {
  stop();
}
