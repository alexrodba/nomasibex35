import { expect, test, waitUntilInteractive } from './fixtures'

test('opens the Spanish menu and moves the focus to its close button', async ({
  page,
}) => {
  await page.goto('/')
  await waitUntilInteractive(page)

  await page.getByRole('button', { name: 'Menú' }).click()

  const menu = page.getByRole('navigation', { name: 'Menú' })
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('button', { name: 'Cerrar' })).toBeFocused()
  await expect(page.locator('#header .menu-link')).toHaveAttribute(
    'aria-expanded',
    'true'
  )
  await expect(menu.getByRole('link')).toHaveText([
    'Inicio',
    'Energéticas',
    'Banca',
    'Telefónicas',
    'Vivienda',
    'Servicios',
    'Consumo',
    'Turismo',
    'Otros',
    'Todas las empresas',
    'Sobre el proyecto',
  ])
})

test('opens the Catalan menu and moves the focus to its close button', async ({
  page,
}) => {
  await page.goto('/ca/')
  await waitUntilInteractive(page)

  await page.getByRole('button', { name: 'Menú' }).click()

  const menu = page.getByRole('navigation', { name: 'Menú' })
  await expect(menu).toBeVisible()
  await expect(menu.getByRole('button', { name: 'Tanca' })).toBeFocused()
  await expect(page.locator('#header .menu-link')).toHaveAttribute(
    'aria-expanded',
    'true'
  )
  await expect(menu.getByRole('link')).toHaveText([
    'Inici',
    'Energètiques',
    'Banca',
    'Telefòniques',
    'Habitatge',
    'Serveis',
    'Consum',
    'Turisme',
    'Altres',
    'Totes les empreses',
    'Sobre el projecte',
  ])
})

test('keeps the menu hidden until it is opened', async ({ page }) => {
  await page.goto('/')
  await waitUntilInteractive(page)

  await expect(page.locator('#menu')).toBeHidden()
  await expect(page.locator('#menu')).toHaveAttribute('aria-hidden', 'true')
  await expect(page.getByRole('button', { name: 'Menú' })).toHaveAttribute(
    'aria-expanded',
    'false'
  )
  await expect(page.locator('#wrapper')).not.toHaveAttribute('inert')
})

test('makes the page behind the open menu inert', async ({ page }) => {
  await page.goto('/')
  await waitUntilInteractive(page)

  await page.getByRole('button', { name: 'Menú' }).click()

  await expect(page.locator('#wrapper')).toHaveAttribute('inert')
  await expect(page.locator('.skip-link')).toHaveAttribute('inert')
  await expect(page.locator('.consent-banner')).toHaveAttribute('inert')
  await expect(page.locator('#menu')).not.toHaveAttribute('inert')
  await expect(page.locator('#menu')).toHaveAttribute('aria-hidden', 'false')
})

test('closes the menu with Escape and returns the focus to its button', async ({
  page,
}) => {
  await page.goto('/')
  await waitUntilInteractive(page)
  await page.getByRole('button', { name: 'Menú' }).click()
  await expect(page.getByRole('button', { name: 'Cerrar' })).toBeFocused()

  await page.keyboard.press('Escape')

  await expect(page.locator('#menu')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Menú' })).toBeFocused()
  await expect(page.getByRole('button', { name: 'Menú' })).toHaveAttribute(
    'aria-expanded',
    'false'
  )
  await expect(page.locator('#wrapper')).not.toHaveAttribute('inert')
})

test('closes the menu with its close button and returns the focus', async ({
  page,
}) => {
  await page.goto('/ca/')
  await waitUntilInteractive(page)
  await page.getByRole('button', { name: 'Menú' }).click()
  await expect(page.getByRole('button', { name: 'Tanca' })).toBeFocused()

  await page.getByRole('button', { name: 'Tanca' }).click()

  await expect(page.locator('#menu')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Menú' })).toBeFocused()
  await expect(page.locator('#wrapper')).not.toHaveAttribute('inert')
})

test('goes to a sector from the Spanish menu and closes it', async ({
  page,
}) => {
  await page.goto('/')
  await waitUntilInteractive(page)
  await page.getByRole('button', { name: 'Menú' }).click()

  await page
    .getByRole('navigation', { name: 'Menú' })
    .getByRole('link', { name: 'Banca' })
    .click()

  await expect(page).toHaveURL('/banca/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Banca' })
  ).toBeVisible()
  await expect(page.locator('#menu')).toBeHidden()
  await expect(page.locator('#wrapper')).not.toHaveAttribute('inert')
})

test('goes to the directory from the Catalan menu and closes it', async ({
  page,
}) => {
  await page.goto('/ca/')
  await waitUntilInteractive(page)
  await page.getByRole('button', { name: 'Menú' }).click()

  await page
    .getByRole('navigation', { name: 'Menú' })
    .getByRole('link', { name: 'Totes les empreses' })
    .click()

  await expect(page).toHaveURL('/ca/empreses/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Totes les empreses' })
  ).toBeVisible()
  await expect(page.locator('#menu')).toBeHidden()
  await expect(page.locator('#wrapper')).not.toHaveAttribute('inert')
})

test('returns the focus to the menu button when the current page is chosen', async ({
  page,
}) => {
  await page.goto('/')
  await waitUntilInteractive(page)
  await page.getByRole('button', { name: 'Menú' }).click()

  await page
    .getByRole('navigation', { name: 'Menú' })
    .getByRole('link', { name: 'Inicio' })
    .click()

  await expect(page).toHaveURL('/')
  await expect(page.locator('#menu')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Menú' })).toBeFocused()
})
