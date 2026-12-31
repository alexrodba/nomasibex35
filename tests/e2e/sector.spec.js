import { expect, test } from './fixtures'

test('shows the Spanish energy sector with its IBEX 35 companies', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/energia/')

  await expect(page).toHaveTitle(
    'Alternativas al IBEX 35: Energéticas | No Más IBEX 35'
  )
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Energéticas' })
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 2, name: 'El poder, para el pueblo' })
  ).toBeVisible()
  await expect(
    page.getByText('Las empresas de este sector listadas en el IBEX 35 son:')
  ).toBeVisible()
  await expect(page.locator('.ibex-list li')).toContainText([
    'Iberdrola',
    'Naturgy (antes Gas Natural Fenosa)',
    'Repsol',
  ])
  expect(externalRequests).toEqual([])
})

test('shows the Catalan energy sector with its IBEX 35 companies', async ({
  page,
  externalRequests,
}) => {
  await page.goto('/ca/energia/')

  await expect(page).toHaveTitle(
    "Alternatives a l'IBEX 35: Energètiques | No Más IBEX 35"
  )
  await expect(page.locator('html')).toHaveAttribute('lang', 'ca')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Energètiques' })
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 2, name: 'El poder, per al poble' })
  ).toBeVisible()
  await expect(
    page.getByText(
      "Les empreses d'aquest sector que cotitzen a l'IBEX 35 són:"
    )
  ).toBeVisible()
  await expect(page.locator('.ibex-list li')).toContainText([
    'Iberdrola',
    'Naturgy (abans Gas Natural Fenosa)',
    'Repsol',
  ])
  expect(externalRequests).toEqual([])
})

test('describes each alternative of a Spanish sector on a card', async ({
  page,
}) => {
  await page.goto('/energia/')
  const card = page.locator('#som-energia')

  await expect(page.getByText('Las alternativas que proponemos:')).toBeVisible()
  await expect(page.locator('.company h3')).toContainText([
    'Goiener',
    'Som Energia',
  ])
  await expect(
    card.getByRole('heading', { level: 3, name: 'Som Energia' })
  ).toBeVisible()
  await expect(
    card.getByRole('list', { name: 'Etiquetas' }).getByRole('listitem')
  ).toHaveText(['Cooperativa', '100% renovable', 'Empresa local'])
  await expect(
    card.getByText('Som Energia es una cooperativa de consumo de energía verde')
  ).toBeVisible()
  await expect(card.locator('.company-meta')).toContainText('Sede')
  await expect(card.locator('.company-meta')).toContainText('Girona')
  await expect(card.locator('.company-meta')).toContainText('Revisado')
  await expect(page.locator('.disclaimer')).toContainText(
    'Esto no es asesoramiento financiero ni legal.'
  )
})

test('describes each alternative of a Catalan sector on a card', async ({
  page,
}) => {
  await page.goto('/ca/energia/')
  const card = page.locator('#som-energia')

  await expect(page.getByText('Les alternatives que proposem:')).toBeVisible()
  await expect(page.locator('.company h3')).toContainText([
    'Goiener',
    'Som Energia',
  ])
  await expect(
    card.getByRole('heading', { level: 3, name: 'Som Energia' })
  ).toBeVisible()
  await expect(
    card.getByRole('list', { name: 'Etiquetes' }).getByRole('listitem')
  ).toHaveText(['Cooperativa', '100% renovable', 'Empresa local'])
  await expect(
    card.getByText("Som Energia és una cooperativa de consum d'energia verda")
  ).toBeVisible()
  await expect(card.locator('.company-meta')).toContainText('Seu')
  await expect(card.locator('.company-meta')).toContainText('Girona')
  await expect(card.locator('.company-meta')).toContainText('Revisat')
  await expect(page.locator('.disclaimer')).toContainText(
    'Això no és assessorament financer ni legal.'
  )
})

test('tags the signup link of a Spanish sector page for the company', async ({
  page,
}) => {
  await page.goto('/energia/')
  const signup = page
    .locator('#som-energia')
    .getByRole('link', { name: 'Date de alta' })

  await expect(signup).toHaveAttribute(
    'href',
    'https://www.somenergia.coop/es/hazte-socio-a/?utm_source=nomasibex35&utm_medium=referral&utm_campaign=energia&utm_content=sector-cta-es'
  )
  await expect(signup).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(signup).toHaveAttribute('target', '_blank')
})

test('tags the signup link of a Catalan sector page for the company', async ({
  page,
}) => {
  await page.goto('/ca/energia/')
  const signup = page
    .locator('#som-energia')
    .getByRole('link', { name: "Dona't d'alta" })

  await expect(signup).toHaveAttribute(
    'href',
    'https://www.somenergia.coop/es/hazte-socio-a/?utm_source=nomasibex35&utm_medium=referral&utm_campaign=energia&utm_content=sector-cta-ca'
  )
  await expect(signup).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(signup).toHaveAttribute('target', '_blank')
})

test('tags the company name link of a Spanish sector page', async ({
  page,
}) => {
  await page.goto('/energia/')
  const nameLink = page
    .locator('#som-energia')
    .getByRole('link', { name: 'Som Energia', exact: true })

  await expect(nameLink).toHaveAttribute(
    'href',
    'https://www.somenergia.coop/?utm_source=nomasibex35&utm_medium=referral&utm_campaign=energia&utm_content=sector-name-es'
  )
  await expect(nameLink).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(nameLink).toHaveAttribute('target', '_blank')
})

test('tags the company name link of a Catalan sector page', async ({
  page,
}) => {
  await page.goto('/ca/energia/')
  const nameLink = page
    .locator('#som-energia')
    .getByRole('link', { name: 'Som Energia', exact: true })

  await expect(nameLink).toHaveAttribute(
    'href',
    'https://www.somenergia.coop/?utm_source=nomasibex35&utm_medium=referral&utm_campaign=energia&utm_content=sector-name-ca'
  )
  await expect(nameLink).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(nameLink).toHaveAttribute('target', '_blank')
})

test('explains in Spanish why the other companies have no alternative', async ({
  page,
}) => {
  await page.goto('/otros/')
  const explanation = page.locator('#two')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Otros' })
  ).toBeVisible()
  await expect(page.locator('.ibex-list li')).toContainText([
    'Acerinox (acero inoxidable)',
    'Grifols (hemoderivados)',
  ])
  await expect(explanation).toContainText(
    'Para estas empresas no hay una alternativa de consumo sensata'
  )
  await expect(
    explanation.getByRole('link', { name: 'Sugerir una empresa' })
  ).toHaveAttribute(
    'href',
    'https://github.com/alexrodba/nomasibex35/issues/new?template=sugerir-empresa.yml'
  )
  await expect(
    explanation.getByRole('link', { name: 'Sugerir una empresa' })
  ).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(page.locator('.company')).toHaveCount(0)
  await expect(page.getByText('Las alternativas que proponemos:')).toHaveCount(0)
  await expect(page.locator('.disclaimer')).toHaveCount(0)
})

test('explains in Catalan why the other companies have no alternative', async ({
  page,
}) => {
  await page.goto('/ca/altres/')
  const explanation = page.locator('#two')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Altres' })
  ).toBeVisible()
  await expect(page.locator('.ibex-list li')).toContainText([
    'Acerinox (acer inoxidable)',
    'Grifols (hemoderivats)',
  ])
  await expect(explanation).toContainText(
    'Per a aquestes empreses no hi ha una alternativa de consum sensata'
  )
  await expect(
    explanation.getByRole('link', { name: 'Suggerir una empresa' })
  ).toHaveAttribute(
    'href',
    'https://github.com/alexrodba/nomasibex35/issues/new?template=sugerir-empresa.yml'
  )
  await expect(
    explanation.getByRole('link', { name: 'Suggerir una empresa' })
  ).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(page.locator('.company')).toHaveCount(0)
  await expect(page.getByText('Les alternatives que proposem:')).toHaveCount(0)
  await expect(page.locator('.disclaimer')).toHaveCount(0)
})
