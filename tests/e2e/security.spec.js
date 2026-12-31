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
