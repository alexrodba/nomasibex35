import { defineConfig, devices } from '@playwright/test'

// E2E_PORT keeps two checkouts on one machine from testing each other's build.
const port = process.env.E2E_PORT || '9100'
const origin = `http://localhost:${port}`

/**
 * Browser tests run against the built site in public/, so what is tested is
 * what gets published. Build it first with `npm run build:e2e`, which sets a
 * made-up analytics token: without one the consent banner never appears.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: origin, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run serve -- --port ${port}`,
    url: origin,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
