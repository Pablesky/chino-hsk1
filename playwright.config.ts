import { defineConfig } from '@playwright/test';

// BASE_URL lets the same test run against the published site, e.g.
// BASE_URL=https://example.github.io/chino-hsk1/ npx playwright test
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:4173/';
const external = !!process.env.BASE_URL;

export default defineConfig({
  testDir: 'e2e',
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    viewport: { width: 412, height: 915 },
    deviceScaleFactor: 2.625,
    isMobile: true,
    hasTouch: true,
    locale: 'es-ES',
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
    serviceWorkers: 'allow',
    acceptDownloads: true,
  },
  webServer: external ? undefined : {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: true,
  },
});
