import AxeBuilder from '@axe-core/playwright'
import { expect, test, waitUntilInteractive } from './fixtures'

/**
 * Pages fade in and the menu fades over them. Half-way through, colours are
 * blended and axe would measure contrasts that no visitor gets to read.
 */
async function waitForAnimationsToEnd(page) {
  await waitUntilInteractive(page)
  await page.evaluate(() =>
    Promise.allSettled(
      document.getAnimations().map((animation) => animation.finished)
    )
  )
}

for (const path of [
  '/',
  '/ca/',
  '/energia/',
  '/ca/energia/',
  '/empresas/',
  '/ca/empreses/',
  '/sobre/',
  '/ca/sobre/',
  '/cookies/',
  '/ca/cookies/',
]) {
  test(`has no accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path)
    await waitForAnimationsToEnd(page)

    const { violations } = await new AxeBuilder({ page }).analyze()

    expect(violations).toEqual([])
  })
}

for (const path of ['/', '/ca/']) {
  test(`has no accessibility violations on ${path} with the menu open`, async ({
    page,
  }) => {
    await page.goto(path)
    await waitUntilInteractive(page)
    await page.getByRole('button', { name: 'Menú' }).click()
    await expect(page.getByRole('navigation', { name: 'Menú' })).toBeVisible()
    await waitForAnimationsToEnd(page)

    const { violations } = await new AxeBuilder({ page }).analyze()

    expect(violations).toEqual([])
  })
}

test('reaches the Spanish skip link with the first Tab', async ({ page }) => {
  await page.goto('/')
  await waitUntilInteractive(page)

  await page.keyboard.press('Tab')

  await expect(
    page.getByRole('link', { name: 'Saltar al contenido' })
  ).toBeFocused()
  await expect(
    page.getByRole('link', { name: 'Saltar al contenido' })
  ).toBeInViewport()
})

test('reaches the Catalan skip link with the first Tab', async ({ page }) => {
  await page.goto('/ca/')
  await waitUntilInteractive(page)

  await page.keyboard.press('Tab')

  await expect(
    page.getByRole('link', { name: 'Salta al contingut' })
  ).toBeFocused()
  await expect(
    page.getByRole('link', { name: 'Salta al contingut' })
  ).toBeInViewport()
})

test('moves the focus to the main content from the Spanish skip link', async ({
  page,
}) => {
  await page.goto('/energia/')
  await waitUntilInteractive(page)
  await page.keyboard.press('Tab')

  await page.keyboard.press('Enter')

  await expect(page.getByRole('main')).toBeFocused()
  await expect(page).toHaveURL('/energia/#content')
})

test('moves the focus to the main content from the Catalan skip link', async ({
  page,
}) => {
  await page.goto('/ca/energia/')
  await waitUntilInteractive(page)
  await page.keyboard.press('Tab')

  await page.keyboard.press('Enter')

  await expect(page.getByRole('main')).toBeFocused()
  await expect(page).toHaveURL('/ca/energia/#content')
})

test('opens the menu without movement for visitors who prefer less motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await waitUntilInteractive(page)
  await expect(page.locator('#menu .inner')).toHaveCSS('transform', 'none')

  await page.getByRole('button', { name: 'Menú' }).click()

  await expect(page.getByRole('navigation', { name: 'Menú' })).toBeVisible()
  await expect(page.locator('#menu .inner')).toHaveCSS('transform', 'none')
  await expect(page.locator('#menu .inner')).toHaveCSS(
    'transition-property',
    'opacity, visibility'
  )
  await expect(page.locator('#menu')).toHaveCSS('transform', 'none')
  await expect(page.locator('#menu')).toHaveCSS(
    'transition-property',
    'opacity, visibility'
  )
})
