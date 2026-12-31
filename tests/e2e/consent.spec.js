import { expect, test, waitUntilInteractive } from './fixtures'

test('asks a first-time visitor in Spanish before loading analytics', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')
  const banner = page.getByRole('region', { name: 'Aviso de cookies' })

  await expect(banner).toBeVisible()
  await expect(banner).toContainText(
    'Usamos Cloudflare Web Analytics, que no instala cookies, para saber qué secciones se visitan más. Solo se activa si aceptas.'
  )
  await expect(banner.getByRole('button', { name: 'Rechazar' })).toBeVisible()
  await expect(banner.getByRole('button', { name: 'Aceptar' })).toBeVisible()
  await expect(
    banner.getByRole('link', { name: 'Más información' })
  ).toHaveAttribute('href', '/cookies/')
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe(null)
  expect(externalRequests).toEqual([])
})

test('asks a first-time visitor in Catalan before loading analytics', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/ca/')
  const banner = page.getByRole('region', { name: 'Avís de galetes' })

  await expect(banner).toBeVisible()
  await expect(banner).toContainText(
    "Fem servir Cloudflare Web Analytics, que no instal·la galetes, per saber quines seccions es visiten més. Només s'activa si ho acceptes."
  )
  await expect(banner.getByRole('button', { name: 'Rebutja' })).toBeVisible()
  await expect(banner.getByRole('button', { name: 'Accepta' })).toBeVisible()
  await expect(
    banner.getByRole('link', { name: 'Més informació' })
  ).toHaveAttribute('href', '/ca/cookies/')
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe(null)
  expect(externalRequests).toEqual([])
})

test('loads nothing from outside while the visitor browses without choosing', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeVisible()

  await page.locator('.tiles article').filter({ hasText: 'Energéticas' }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Energéticas' })
  ).toBeVisible()

  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeVisible()
  expect(externalRequests).toEqual([])
})

test('loads no analytics after the visitor declines', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Rechazar' }).click()

  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeHidden()
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe('denied')
  expect(externalRequests).toEqual([])
})

test('loads no analytics after the visitor declines in Catalan', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/ca/')

  await page.getByRole('button', { name: 'Rebutja' }).click()

  await expect(page.getByRole('region', { name: 'Avís de galetes' })).toBeHidden()
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe('denied')
  expect(externalRequests).toEqual([])
})

test('remembers a refusal after a reload', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Rechazar' }).click()

  await page.reload()
  await waitUntilInteractive(page)

  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeHidden()
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe('denied')
  expect(externalRequests).toEqual([])
})

test('remembers a refusal on the next page the visitor opens', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Rechazar' }).click()

  await page.goto('/ca/energia/')
  await waitUntilInteractive(page)

  await expect(page.getByRole('region', { name: 'Avís de galetes' })).toBeHidden()
  expect(externalRequests).toEqual([])
})

test('remembers a refusal while the visitor follows links in the site', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Rechazar' }).click()

  await page.locator('.tiles article').filter({ hasText: 'Banca' }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Banca' })
  ).toBeVisible()

  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeHidden()
  expect(externalRequests).toEqual([])
})

test('loads analytics with the site token once the visitor accepts', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Aceptar' }).click()

  await expect
    .poll(() => externalRequests)
    .toEqual(['https://static.cloudflareinsights.com/beacon.min.js'])
  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeHidden()
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe('granted')
  await expect(page.locator('script[data-cf-beacon]')).toHaveAttribute(
    'data-cf-beacon',
    '{"token":"e2e-test-token"}'
  )
})

test('loads analytics once the visitor accepts in Catalan', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/ca/')

  await page.getByRole('button', { name: 'Accepta' }).click()

  await expect
    .poll(() => externalRequests)
    .toEqual(['https://static.cloudflareinsights.com/beacon.min.js'])
  await expect(page.getByRole('region', { name: 'Avís de galetes' })).toBeHidden()
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe('granted')
})

test('remembers an acceptance after a reload and loads analytics again', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aceptar' }).click()
  await expect
    .poll(() => externalRequests)
    .toEqual(['https://static.cloudflareinsights.com/beacon.min.js'])

  await page.reload()
  await waitUntilInteractive(page)

  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeHidden()
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe('granted')
  expect(externalRequests).toEqual([
    'https://static.cloudflareinsights.com/beacon.min.js',
    'https://static.cloudflareinsights.com/beacon.min.js',
  ])
})

test('loads analytics on the next visit of a visitor who accepted', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aceptar' }).click()
  await expect
    .poll(() => externalRequests)
    .toEqual(['https://static.cloudflareinsights.com/beacon.min.js'])

  await page.goto('/ca/energia/')
  await waitUntilInteractive(page)

  await expect(page.getByRole('region', { name: 'Avís de galetes' })).toBeHidden()
  expect(externalRequests).toEqual([
    'https://static.cloudflareinsights.com/beacon.min.js',
    'https://static.cloudflareinsights.com/beacon.min.js',
  ])
})

test('loads analytics only once while an accepted visitor follows links', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Aceptar' }).click()
  await expect
    .poll(() => externalRequests)
    .toEqual(['https://static.cloudflareinsights.com/beacon.min.js'])

  await page.locator('.tiles article').filter({ hasText: 'Banca' }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Banca' })
  ).toBeVisible()

  expect(externalRequests).toEqual([
    'https://static.cloudflareinsights.com/beacon.min.js',
  ])
})

test('deletes what Google Analytics left and asks a returning visitor again', async ({
  page,
  context,
  baseURL,
  externalRequests,
}) => {
  await context.addCookies([
    { name: '_ga', value: 'GA1.1.1.1', url: baseURL },
    { name: '_ga_OLD0000000', value: 'GS1.1.1', url: baseURL },
    { name: '_gallery', value: 'kept', url: baseURL },
  ])
  await page.goto('/humans.txt')
  await page.evaluate(() =>
    window.localStorage.setItem('nmi35-consent', 'granted')
  )

  await page.goto('/')

  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeVisible()
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-consent'))
  ).toBe(null)
  expect((await context.cookies()).map(({ name }) => name)).toEqual([
    '_gallery',
  ])
  expect(externalRequests).toEqual([])
})
