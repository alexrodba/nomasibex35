import { test as base, expect } from '@playwright/test'

/**
 * The page of every browser test. Requests to any host other than the local
 * server are cancelled and recorded, so no test ever reaches the internet.
 */
export const test = base.extend({
  externalRequests: [async ({ page, baseURL }, use) => {
    const externalRequests = []
    await page.route(
      (url) => url.origin !== baseURL,
      (route) => {
        externalRequests.push(route.request().url())
        return route.abort()
      }
    )
    await use(externalRequests)
  }, { auto: true }],
})

/**
 * The built HTML shows the buttons before React handles their clicks. The
 * layout drops its "is-loading" class once it does, and once the scripts that
 * could load analytics have run.
 */
export async function waitUntilInteractive(page) {
  await expect(page.locator('.body')).not.toHaveClass(/is-loading/)
}

export { expect }
