import { defineConfig, devices } from '@playwright/test';

// Not 4321, so `npm run dev` can keep running during the tests.
const PORT = 4322;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${PORT}`, trace: 'on-first-retry' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    // Scroll snapping differs between engines, and Alex's visitors are
    // mostly on iPhones, so the scene is also checked in Safari's engine.
    { name: 'safari', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: {
    // --ignore-lock: Astro otherwise refuses to start beside a running `npm run dev`.
    command: `npx astro dev --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
