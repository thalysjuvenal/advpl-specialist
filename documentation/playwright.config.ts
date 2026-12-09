import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://localhost:4321/advpl-specialist/';

export default defineConfig({
  testDir: 'e2e',
  reporter: 'list',
  use: { baseURL },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node e2e/serve-out.mjs 4321',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
