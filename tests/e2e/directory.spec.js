import { expect, test, waitUntilInteractive } from './fixtures'

/** The names on the company cards that follow the heading of a sector. */
function companiesUnder(page, sectorName) {
  return page
    .locator(`.directory-sector:has-text("${sectorName}") + .spotlights`)
    .getByRole('heading', { level: 3 })
}

test('lists the companies under their sector in Spanish', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/empresas/')

  await expect(page).toHaveTitle('Todas las empresas | No Más IBEX 35')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Todas las empresas' })
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 2 }).getByRole('link', {
      name: 'Energéticas',
    })
  ).toHaveAttribute('href', '/energia/')
  await expect(companiesUnder(page, 'Energéticas')).toContainText([
    'Goiener',
    'Som Energia',
  ])
  await expect(companiesUnder(page, 'Banca')).toContainText([
    'Fiare Banca Etica',
    'Triodos Bank',
  ])
  await expect(companiesUnder(page, 'Telefónicas')).toContainText([
    'Som Connexió',
  ])
  await expect(companiesUnder(page, 'Vivienda')).toContainText(['Sostre Cívic'])
  await expect(companiesUnder(page, 'Servicios')).toContainText([
    'Mutua Madrileña',
  ])
  await expect(companiesUnder(page, 'Consumo')).toContainText(['Veritas'])
  await expect(companiesUnder(page, 'Turismo')).toContainText(['Renfe'])
  await expect(
    companiesUnder(page, 'Banca').filter({ hasText: 'Som Energia' })
  ).toHaveCount(0)
  expect(externalRequests).toEqual([])
})

test('lists the companies under their sector in Catalan', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/ca/empreses/')

  await expect(page).toHaveTitle('Totes les empreses | No Más IBEX 35')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Totes les empreses' })
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 2 }).getByRole('link', {
      name: 'Energètiques',
    })
  ).toHaveAttribute('href', '/ca/energia/')
  await expect(companiesUnder(page, 'Energètiques')).toContainText([
    'Goiener',
    'Som Energia',
  ])
  await expect(companiesUnder(page, 'Banca')).toContainText([
    'Fiare Banca Etica',
    'Triodos Bank',
  ])
  await expect(companiesUnder(page, 'Telefòniques')).toContainText([
    'Som Connexió',
  ])
  await expect(companiesUnder(page, 'Habitatge')).toContainText([
    'Sostre Cívic',
  ])
  await expect(companiesUnder(page, 'Serveis')).toContainText([
    'Mutua Madrileña',
  ])
  await expect(companiesUnder(page, 'Consum')).toContainText(['Veritas'])
  await expect(companiesUnder(page, 'Turisme')).toContainText(['Renfe'])
  await expect(
    companiesUnder(page, 'Banca').filter({ hasText: 'Som Energia' })
  ).toHaveCount(0)
  expect(externalRequests).toEqual([])
})

test('tags the links of the directory as coming from the directory', async ({
  page,
}) => {
  await page.goto('/empresas/')
  const card = page.locator('#som-energia')

  await expect(
    card.getByRole('link', { name: 'Date de alta' })
  ).toHaveAttribute(
    'href',
    'https://www.somenergia.coop/es/hazte-socio-a/?utm_source=nomasibex35&utm_medium=referral&utm_campaign=energia&utm_content=directory-cta-es'
  )
  await expect(
    card.getByRole('link', { name: 'Som Energia', exact: true })
  ).toHaveAttribute(
    'href',
    'https://www.somenergia.coop/?utm_source=nomasibex35&utm_medium=referral&utm_campaign=energia&utm_content=directory-name-es'
  )
})

test('shows every company of the Spanish directory until a tag is chosen', async ({
  page,
}) => {
  await page.goto('/empresas/')
  const filter = page.getByRole('group', { name: 'Filtrar por etiqueta' })

  await expect(
    filter.getByRole('button', { name: 'Todas', exact: true })
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    filter.getByRole('button', { name: 'Banca ética' })
  ).toHaveAttribute('aria-pressed', 'false')
  await expect(filter.getByRole('button', { pressed: true })).toHaveCount(1)
})

test('narrows the Spanish directory to the companies with one tag', async ({
  page,
}) => {
  await page.goto('/empresas/')
  await waitUntilInteractive(page)
  const filter = page.getByRole('group', { name: 'Filtrar por etiqueta' })
  const companies = page.locator('.company')
  const unfilteredCount = await companies.count()

  await filter.getByRole('button', { name: 'Banca ética' }).click()

  await expect(
    filter.getByRole('button', { name: 'Banca ética' })
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    filter.getByRole('button', { name: 'Todas', exact: true })
  ).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#triodos-bank')).toBeVisible()
  await expect(page.locator('#som-energia')).toHaveCount(0)
  await expect(
    page.getByRole('heading', { level: 2, name: 'Energéticas' })
  ).toHaveCount(0)
  await expect(
    companies.filter({ hasNot: page.locator('.tag-banca-etica') })
  ).toHaveCount(0)
  expect(await companies.count()).toBeGreaterThan(0)
  expect(await companies.count()).toBeLessThan(unfilteredCount)
})

test('narrows the Catalan directory to the companies with one tag', async ({
  page,
}) => {
  await page.goto('/ca/empreses/')
  await waitUntilInteractive(page)
  const filter = page.getByRole('group', { name: 'Filtra per etiqueta' })
  const companies = page.locator('.company')
  const unfilteredCount = await companies.count()

  await filter.getByRole('button', { name: 'Banca ètica' }).click()

  await expect(
    filter.getByRole('button', { name: 'Banca ètica' })
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    filter.getByRole('button', { name: 'Totes', exact: true })
  ).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#triodos-bank')).toBeVisible()
  await expect(page.locator('#som-energia')).toHaveCount(0)
  await expect(
    page.getByRole('heading', { level: 2, name: 'Energètiques' })
  ).toHaveCount(0)
  await expect(
    companies.filter({ hasNot: page.locator('.tag-banca-etica') })
  ).toHaveCount(0)
  expect(await companies.count()).toBeGreaterThan(0)
  expect(await companies.count()).toBeLessThan(unfilteredCount)
})

test('restores the whole Spanish directory with "Todas"', async ({ page }) => {
  await page.goto('/empresas/')
  await waitUntilInteractive(page)
  const filter = page.getByRole('group', { name: 'Filtrar por etiqueta' })
  const companies = page.locator('.company')
  const unfilteredCount = await companies.count()
  await filter.getByRole('button', { name: 'Banca ética' }).click()
  await expect(page.locator('#som-energia')).toHaveCount(0)

  await filter.getByRole('button', { name: 'Todas', exact: true }).click()

  await expect(
    filter.getByRole('button', { name: 'Todas', exact: true })
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    filter.getByRole('button', { name: 'Banca ética' })
  ).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#som-energia')).toBeVisible()
  await expect(companies).toHaveCount(unfilteredCount)
})

test('restores the whole Catalan directory with "Totes"', async ({ page }) => {
  await page.goto('/ca/empreses/')
  await waitUntilInteractive(page)
  const filter = page.getByRole('group', { name: 'Filtra per etiqueta' })
  const companies = page.locator('.company')
  const unfilteredCount = await companies.count()
  await filter.getByRole('button', { name: 'Banca ètica' }).click()
  await expect(page.locator('#som-energia')).toHaveCount(0)

  await filter.getByRole('button', { name: 'Totes', exact: true }).click()

  await expect(
    filter.getByRole('button', { name: 'Totes', exact: true })
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    filter.getByRole('button', { name: 'Banca ètica' })
  ).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('#som-energia')).toBeVisible()
  await expect(companies).toHaveCount(unfilteredCount)
})
