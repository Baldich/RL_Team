import { defineConfig } from '@playwright/test';

if (!process.env.PROTUBE_E2E_URL) {
  throw new Error('Use npm test to start the isolated ProTube instance.');
}

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  use: {
    browserName: 'chromium',
    baseURL: process.env.PROTUBE_E2E_URL,
    trace: 'retain-on-failure',
  },
});
