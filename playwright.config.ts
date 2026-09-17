import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3300',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run start -- -p 3300',
    url: 'http://localhost:3300',
    reuseExistingServer: false,
    timeout: 60000,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'tablet-landscape', use: { viewport: { width: 1180, height: 820 } } },
    { name: 'tablet-portrait', use: { viewport: { width: 820, height: 1180 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 } } },
  ],
});