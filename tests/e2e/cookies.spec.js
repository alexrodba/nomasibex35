import { expect, test, waitUntilInteractive } from './fixtures'

test('explains the cookies in Spanish', async ({ page, externalRequests }) => {
  await page.goto('/cookies/')

  await expect(page).toHaveTitle('Política de cookies | No Más IBEX 35')
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Política de cookies' })
  ).toBeVisible()
  await expect(
    page.getByText('Si lo rechazas, no se carga nada de Cloudflare')
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Retirar el consentimiento' })
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Volver a preguntar' })
  ).toBeVisible()
  expect(externalRequests).toEqual([])
})

test('explains the cookies in Catalan', async ({ page, externalRequests }) => {
  await page.goto('/ca/cookies/')

  await expect(page).toHaveTitle('Política de galetes | No Más IBEX 35')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ca')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Política de galetes' })
  ).toBeVisible()
  await expect(
    page.getByText('Si ho rebutges, no es carrega res de Cloudflare')
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Retirar el consentiment' })
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Tornar a preguntar' })
  ).toBeVisible()
  expect(externalRequests).toEqual([])
})

test('stores a refusal when consent is withdrawn in Spanish', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/cookies/')
  await page.getByRole('button', { name: 'Aceptar' }).click()
  await expect
    .poll(() => externalRequests)
    .toEqual(['https://static.cloudflareinsights.com/beacon.min.js'])

  const reloaded = page.waitForEvent('load')
  await page.getByRole('button', { name: 'Retirar el consentimiento' }).click()
  await reloaded
  await waitUntilInteractive(page)

  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe('denied')
  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeHidden()
  expect(externalRequests).toEqual([
    'https://static.cloudflareinsights.com/beacon.min.js',
  ])
})

test('stores a refusal when consent is withdrawn in Catalan', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/ca/cookies/')
  await page.getByRole('button', { name: 'Accepta' }).click()
  await expect
    .poll(() => externalRequests)
    .toEqual(['https://static.cloudflareinsights.com/beacon.min.js'])

  const reloaded = page.waitForEvent('load')
  await page.getByRole('button', { name: 'Retirar el consentiment' }).click()
  await reloaded
  await waitUntilInteractive(page)

  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe('denied')
  await expect(page.getByRole('region', { name: 'Avís de galetes' })).toBeHidden()
  expect(externalRequests).toEqual([
    'https://static.cloudflareinsights.com/beacon.min.js',
  ])
})

test('stores a refusal when a visitor who never chose withdraws', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/cookies/')
  await waitUntilInteractive(page)

  const reloaded = page.waitForEvent('load')
  await page.getByRole('button', { name: 'Retirar el consentimiento' }).click()
  await reloaded
  await waitUntilInteractive(page)

  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe('denied')
  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeHidden()
  expect(externalRequests).toEqual([])
})

test('brings the Spanish banner back with "Volver a preguntar"', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/cookies/')
  await page.getByRole('button', { name: 'Rechazar' }).click()
  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeHidden()

  const reloaded = page.waitForEvent('load')
  await page.getByRole('button', { name: 'Volver a preguntar' }).click()
  await reloaded

  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeVisible()
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe(null)
  expect(externalRequests).toEqual([])
})

test('brings the Catalan banner back with "Tornar a preguntar"', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/ca/cookies/')
  await page.getByRole('button', { name: 'Rebutja' }).click()
  await expect(page.getByRole('region', { name: 'Avís de galetes' })).toBeHidden()

  const reloaded = page.waitForEvent('load')
  await page.getByRole('button', { name: 'Tornar a preguntar' }).click()
  await reloaded

  await expect(
    page.getByRole('region', { name: 'Avís de galetes' })
  ).toBeVisible()
  expect(
    await page.evaluate(() => window.localStorage.getItem('nmi35-cloudflare-consent'))
  ).toBe(null)
  expect(externalRequests).toEqual([])
})
