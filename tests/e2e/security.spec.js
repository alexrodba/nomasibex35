import fs from 'fs'
import path from 'path'
import { expect, test, waitUntilInteractive } from './fixtures'

for (const path of [
  '/',
  '/ca/',
  '/energia/',
  '/ca/empreses/',
  '/cookies/',
  '/energy/',
  '/no-existe/',
]) {
  test(`breaks nothing with the content security policy on ${path}`, async ({
    page,
  }) => {
    const violations = []
    page.on('console', (message) => {
      if (message.text().includes('Content Security Policy')) {
        violations.push(message.text())
      }
    })

    await page.goto(path)
    await waitUntilInteractive(page)

    await expect(
      page.locator('meta[http-equiv="Content-Security-Policy"]')
    ).toHaveCount(1)
    expect(violations).toEqual([])
  })
}

test('blocks an inline script that is not part of the page', async ({
  page,
}) => {
  await page.goto('/')

  await page.evaluate(() => {
    const script = document.createElement('script')
    script.textContent = 'window.wasInjected = true'
    document.head.append(script)
  })

  expect(await page.evaluate(() => window.wasInjected)).toBeUndefined()
})

test('publishes no page that names a Google host', () => {
  const pages = fs
    .readdirSync('public', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => path.join(entry.parentPath, entry.name))

  const pagesWithGoogle = pages.filter((page) =>
    /google[\w-]*\.|gstatic\.|doubleclick\./i.test(fs.readFileSync(page, 'utf8'))
  )

  expect(pages.length).toBeGreaterThan(20)
  expect(pagesWithGoogle).toEqual([])
})

test('lets the analytics script run once the visitor accepts', async ({
  page,
}) => {
  const violations = []
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) {
      violations.push(message.text())
    }
  })
  await page.route(
    'https://static.cloudflareinsights.com/beacon.min.js',
    (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        headers: { 'access-control-allow-origin': '*' },
        body: `
          window.wasMeasured = true
          fetch('https://cloudflareinsights.com/cdn-cgi/rum').catch(() => {})
        `,
      })
  )
  await page.goto('/')

  const measurement = page.waitForRequest(
    'https://cloudflareinsights.com/cdn-cgi/rum'
  )
  await page.getByRole('button', { name: 'Aceptar' }).click()
  await measurement

  expect(await page.evaluate(() => window.wasMeasured)).toBe(true)
  expect(violations).toEqual([])
})
