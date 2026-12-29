import { defineConfig, devices } from '@playwright/test';

const PORT = 4329;

/** Tests run on the built site, so run `npm run build` first. */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  // On GitHub, failures are also shown in the summary of the run.
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
  webServer: { command: `npm run preview -- --port ${PORT}`, port: PORT, reuseExistingServer: !process.env.CI },
});
