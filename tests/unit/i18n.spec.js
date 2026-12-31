import { expect, test } from '@playwright/test'
import ca from '../../src/i18n/ca'
import es from '../../src/i18n/es'
import {
  getDictionary,
  localizePath,
  otherLocale,
  pick,
} from '../../src/i18n/index'

function listKeyPaths(dictionary, prefix = '') {
  return Object.entries(dictionary).flatMap(([key, value]) =>
    typeof value === 'object'
      ? listKeyPaths(value, `${prefix}${key}.`)
      : [`${prefix}${key}`]
  )
}

function listEmptyTexts(dictionary, prefix = '') {
  return Object.entries(dictionary).flatMap(([key, value]) => {
    if (typeof value === 'object') {
      return listEmptyTexts(value, `${prefix}${key}.`)
    }
    const text = typeof value === 'function' ? value('Banca') : value
    return text.trim() === '' ? [`${prefix}${key}`] : []
  })
}

test.describe('localizePath', () => {
  test('leaves a Spanish path without a prefix', () => {
    const path = '/banca/'

    const localized = localizePath('es', path)

    expect(localized).toBe('/banca/')
  })

  test('puts the language in front of a Catalan path', () => {
    const path = '/banca/'

    const localized = localizePath('ca', path)

    expect(localized).toBe('/ca/banca/')
  })

  test('adds the leading slash a path lacks', () => {
    const path = 'banca/'

    const localized = localizePath('ca', path)

    expect(localized).toBe('/ca/banca/')
  })
})

test.describe('otherLocale', () => {
  test('gives Catalan for Spanish', () => {
    const locale = 'es'

    const other = otherLocale(locale)

    expect(other).toBe('ca')
  })

  test('gives Spanish for Catalan', () => {
    const locale = 'ca'

    const other = otherLocale(locale)

    expect(other).toBe('es')
  })
})

test.describe('pick', () => {
  test('picks the text of the language asked for', () => {
    const name = { es: 'Energía', ca: 'Energia' }

    const text = pick(name, 'ca')

    expect(text).toBe('Energia')
  })

  test('falls back to Spanish when the language has no text', () => {
    const name = { es: 'Energía' }

    const text = pick(name, 'ca')

    expect(text).toBe('Energía')
  })

  test('gives an empty text when there is nothing to pick from', () => {
    const name = undefined

    const text = pick(name, 'ca')

    expect(text).toBe('')
  })

  test('gives an empty text when no language has one', () => {
    const name = {}

    const text = pick(name, 'ca')

    expect(text).toBe('')
  })
})

test.describe('getDictionary', () => {
  test('gives the Catalan dictionary for Catalan', () => {
    const locale = 'ca'

    const dictionary = getDictionary(locale)

    expect(dictionary.short).toBe('CA')
  })

  test('gives the Spanish dictionary for an unknown language', () => {
    const locale = 'fr'

    const dictionary = getDictionary(locale)

    expect(dictionary.short).toBe('ES')
  })
})

test.describe('dictionaries', () => {
  test('have the same keys in Spanish and in Catalan', () => {
    const spanishKeys = listKeyPaths(es)

    const catalanKeys = listKeyPaths(ca)

    expect(catalanKeys.toSorted()).toEqual(spanishKeys.toSorted())
  })

  test('have no empty text in Spanish', () => {
    const dictionary = es

    const emptyTexts = listEmptyTexts(dictionary)

    expect(emptyTexts).toEqual([])
  })

  test('have no empty text in Catalan', () => {
    const dictionary = ca

    const emptyTexts = listEmptyTexts(dictionary)

    expect(emptyTexts).toEqual([])
  })
})
