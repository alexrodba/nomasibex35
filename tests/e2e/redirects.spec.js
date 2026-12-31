import { expect, test } from './fixtures'

// The addresses of the 2020 site, from LEGACY_PATHS in gatsby-node.js.
const redirects = [
  { legacyPath: '/energy/', sectorPath: '/energia/', heading: 'Energéticas' },
  { legacyPath: '/banking/', sectorPath: '/banca/', heading: 'Banca' },
  { legacyPath: '/telcos/', sectorPath: '/telefonia/', heading: 'Telefónicas' },
  { legacyPath: '/realestate/', sectorPath: '/vivienda/', heading: 'Vivienda' },
  { legacyPath: '/services/', sectorPath: '/servicios/', heading: 'Servicios' },
  { legacyPath: '/consumer/', sectorPath: '/consumo/', heading: 'Consumo' },
  { legacyPath: '/tourism/', sectorPath: '/turismo/', heading: 'Turismo' },
  { legacyPath: '/others/', sectorPath: '/otros/', heading: 'Otros' },
]

for (const { legacyPath, sectorPath, heading } of redirects) {
  test(`redirects ${legacyPath} to ${sectorPath}`, async ({
    page,
    externalRequests,
  }) => {
    await page.goto(legacyPath)

    await expect(page).toHaveURL(sectorPath)
    await expect(
      page.getByRole('heading', { level: 1, name: heading })
    ).toBeVisible()
    expect(externalRequests).toEqual([])
  })
}

test('keeps the old addresses out of search engines', async ({ page }) => {
  const response = await page.request.get('/energy/')
  const html = await response.text()

  expect(response.status()).toBe(200)
  expect(html).toContain('<meta http-equiv="refresh" content="0; url=/energia/"')
  expect(html).toContain('<meta name="robots" content="noindex"')
  expect(html).toContain(
    '<link rel="canonical" href="https://nomasibex35.com/energia/"'
  )
})
