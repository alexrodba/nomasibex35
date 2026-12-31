import { defineConfig } from '@playwright/test'

/** Unit tests import the source directly: no build, no server, no browser. */
export default defineConfig({
  testDir: './tests/unit',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
})
