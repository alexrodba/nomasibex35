import { test as base } from '@playwright/test'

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

export { expect } from '@playwright/test'
