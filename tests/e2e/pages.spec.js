import { expect, test } from './fixtures'

test('shows the Spanish page about the project', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/sobre/')

  await expect(page).toHaveTitle('Sobre el proyecto | No Más IBEX 35')
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Sobre el proyecto' })
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Qué empresas aparecen' })
  ).toBeVisible()
  await expect(
    page.getByText('No vendemos nada: solo ordenamos información pública')
  ).toBeVisible()
  expect(externalRequests).toEqual([])
})

test('shows the Catalan page about the project', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/ca/sobre/')

  await expect(page).toHaveTitle('Sobre el projecte | No Más IBEX 35')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ca')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Sobre el projecte' })
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 2, name: 'Quines empreses hi apareixen' })
  ).toBeVisible()
  await expect(
    page.getByText('No venem res: només ordenem informació pública')
  ).toBeVisible()
  expect(externalRequests).toEqual([])
})

test('links from the footer to the page about the project', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Rechazar' }).click()

  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Sobre el proyecto' })
    .click()

  await expect(page).toHaveURL('/sobre/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Sobre el proyecto' })
  ).toBeVisible()
})

test('leaves the footer links within reach while the cookie banner shows', async ({
  page,
}) => {
  await page.goto('/')
  await expect(
    page.getByRole('region', { name: 'Aviso de cookies' })
  ).toBeVisible()

  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Sobre el proyecto' })
    .click()

  await expect(page).toHaveURL('/sobre/')
})

for (const hiddenPath of [
  '/transparencia/',
  '/ca/transparencia/',
  '/aviso-legal/',
  '/ca/avis-legal/',
]) {
  test(`does not publish the hidden page ${hiddenPath}`, async ({ page }) => {
    const response = await page.goto(hiddenPath)

    expect(response.status()).toBe(404)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Página no encontrada' })
    ).toBeVisible()
  })
}
