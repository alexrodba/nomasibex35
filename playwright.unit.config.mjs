import { defineConfig } from '@playwright/test'

/** Unit tests import the source directly: no build, no server, no browser. */
export default defineConfig({
  testDir: './tests/unit',
  // Each run empties its folder. Sharing one would break browser tests that run at the same time.
  outputDir: './test-results/unit',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
})
