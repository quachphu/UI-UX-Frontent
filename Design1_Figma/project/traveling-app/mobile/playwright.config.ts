import { defineConfig } from '@playwright/test';

/** The web build of the app, on a phone sized page. "npm run export:web" first, or set E2E_URL to a running app. */
const url = process.env.E2E_URL ?? 'http://localhost:8099';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  timeout: 40_000,
  expect: { timeout: 8_000 },
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: { baseURL: url, actionTimeout: 6_000, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'light', use: { colorScheme: 'light' } },
    { name: 'dark', use: { colorScheme: 'dark' }, grep: /@dark/ },
  ],
  webServer: process.env.E2E_URL ? undefined : { command: 'node scripts/serve.mjs dist-web 8099', url, reuseExistingServer: !process.env.CI },
});
