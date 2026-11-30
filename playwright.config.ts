import { defineConfig } from '@playwright/test';

/** End-to-end visitor + Super Admin journeys. Requires API (4000), web (3000) and admin (3001) running. */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  use: { baseURL: process.env.E2E_WEB_URL ?? 'http://localhost:3000', trace: 'retain-on-failure' },
});
