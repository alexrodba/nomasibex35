import { expect, test, waitUntilInteractive } from './fixtures'

test('shows the Spanish home page with a link to each sector', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/')

  await expect(page).toHaveTitle('No Más IBEX 35')
  await expect(
    page.getByRole('heading', { level: 1, name: 'No más IBEX 35' })
  ).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expect(page.locator('.tiles article')).toHaveCount(8)
  await expect(
    page.locator('.tiles').getByRole('link', { name: 'Energéticas' })
  ).toHaveAttribute('href', '/energia/')
  await expect(
    page.locator('.tiles').getByRole('link', { name: 'Vivienda' })
  ).toHaveAttribute('href', '/vivienda/')
  expect(externalRequests).toEqual([])
})

test('shows the Catalan home page with a link to each sector', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/ca/')

  await expect(page).toHaveTitle('No Más IBEX 35')
  await expect(
    page.getByRole('heading', { level: 1, name: 'No més IBEX 35' })
  ).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ca')
  await expect(page.locator('.tiles article')).toHaveCount(8)
  await expect(
    page.locator('.tiles').getByRole('link', { name: 'Energètiques' })
  ).toHaveAttribute('href', '/ca/energia/')
  await expect(
    page.locator('.tiles').getByRole('link', { name: 'Habitatge' })
  ).toHaveAttribute('href', '/ca/habitatge/')
  expect(externalRequests).toEqual([])
})

test('opens a sector from its tile on the home page', async ({ page }) => {
  await page.goto('/')
  await waitUntilInteractive(page)

  await page.locator('.tiles article').filter({ hasText: 'Banca' }).click()

  await expect(page).toHaveURL('/banca/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Banca' })
  ).toBeVisible()
})

test('links from the Spanish home page to the directory', async ({ page }) => {
  await page.goto('/')
  await waitUntilInteractive(page)

  await page.getByRole('link', { name: 'Ver todas las empresas' }).click()

  await expect(page).toHaveURL('/empresas/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Todas las empresas' })
  ).toBeVisible()
})

test('links from the Catalan home page to the directory', async ({ page }) => {
  await page.goto('/ca/')
  await waitUntilInteractive(page)

  await page.getByRole('link', { name: 'Veure totes les empreses' }).click()

  await expect(page).toHaveURL('/ca/empreses/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Totes les empreses' })
  ).toBeVisible()
})

test('switches from the Spanish home page to the Catalan one', async ({
  page,
}) => {
  await page.goto('/')

  await page.getByRole('link', { name: 'CA, Idioma: Català' }).click()

  await expect(page).toHaveURL('/ca/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'No més IBEX 35' })
  ).toBeVisible()
})

test('switches from the Catalan home page to the Spanish one', async ({
  page,
}) => {
  await page.goto('/ca/')

  await page.getByRole('link', { name: 'ES, Idioma: Castellano' }).click()

  await expect(page).toHaveURL('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'No más IBEX 35' })
  ).toBeVisible()
})

test('keeps the visitor on the same page when switching language', async ({
  page,
}) => {
  await page.goto('/vivienda/')

  await page.getByRole('link', { name: 'CA, Idioma: Català' }).click()

  await expect(page).toHaveURL('/ca/habitatge/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Habitatge' })
  ).toBeVisible()
})
