import { expect, test } from './fixtures'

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
  expect(externalRequests).toEqual([])
})

test('switches from the Spanish home page to the Catalan one', async ({
  page,
}) => {
  await page.goto('/')

  await page.getByRole('link', { name: 'Idioma: Català' }).click()

  await expect(page).toHaveURL('/ca/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'No més IBEX 35' })
  ).toBeVisible()
})
