import { expect, test, waitUntilInteractive } from './fixtures'

test('answers an unknown address with the not-found page', async ({
  page,
  externalRequests,
}) => {
  const response = await page.goto('/no-existe/')

  expect(response.status()).toBe(404)
  await expect(page).toHaveTitle('Página no encontrada | No Más IBEX 35')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Página no encontrada' })
  ).toBeVisible()
  await expect(
    page.getByText('Esta página no existe (de momento).')
  ).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex'
  )
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0)
  expect(externalRequests).toEqual([])
})

test('answers an unknown Catalan address with the not-found page', async ({
  page,
}) => {
  const response = await page.goto('/ca/no-existeix/')

  expect(response.status()).toBe(404)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Página no encontrada' })
  ).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex'
  )
})

test('leads from the not-found page back to the home page', async ({
  page,
}) => {
  await page.goto('/no-existe/')
  await waitUntilInteractive(page)

  await page.getByRole('link', { name: 'Volver al inicio' }).click()

  await expect(page).toHaveURL('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'No más IBEX 35' })
  ).toBeVisible()
})
