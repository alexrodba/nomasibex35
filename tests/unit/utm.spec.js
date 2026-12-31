import { expect, test } from '@playwright/test'
import { withUtm } from '../../src/lib/utm'

test.describe('withUtm', () => {
  test('adds the source, medium, campaign and content of the link', () => {
    const href = 'https://cooperativa.example/alta'

    const tagged = withUtm(href, {
      campaign: 'energia',
      page: 'directory',
      placement: 'name',
      locale: 'ca',
    })

    expect(tagged).toBe(
      'https://cooperativa.example/alta?utm_source=nomasibex35&utm_medium=referral&utm_campaign=energia&utm_content=directory-name-ca'
    )
  })

  test('keeps the UTM parameters the link already has', () => {
    const href = 'https://cooperativa.example/?utm_source=boletin'

    const tagged = withUtm(href, { campaign: 'banca' })

    expect(new URL(tagged).searchParams.getAll('utm_source')).toEqual([
      'boletin',
    ])
  })

  test('uses the sector page, the button and Spanish when nothing else is said', () => {
    const href = 'https://cooperativa.example/alta'

    const tagged = withUtm(href, { campaign: 'energia' })

    expect(tagged).toBe(
      'https://cooperativa.example/alta?utm_source=nomasibex35&utm_medium=referral&utm_campaign=energia&utm_content=sector-cta-es'
    )
  })

  test('leaves the campaign out when no options are given', () => {
    const href = 'https://cooperativa.example/alta'

    const tagged = withUtm(href)

    expect(tagged).toBe(
      'https://cooperativa.example/alta?utm_source=nomasibex35&utm_medium=referral&utm_content=sector-cta-es'
    )
  })

  test('keeps the query and the hash the link already has', () => {
    const href = 'https://cooperativa.example/alta?plan=basico#precios'

    const tagged = withUtm(href, { campaign: 'banca' })

    expect(tagged).toBe(
      'https://cooperativa.example/alta?plan=basico&utm_source=nomasibex35&utm_medium=referral&utm_campaign=banca&utm_content=sector-cta-es#precios'
    )
  })

  test('returns an empty link unchanged', () => {
    const href = ''

    const tagged = withUtm(href, { campaign: 'banca' })

    expect(tagged).toBe('')
  })

  test('returns a missing link unchanged', () => {
    const href = undefined

    const tagged = withUtm(href, { campaign: 'banca' })

    expect(tagged).toBeUndefined()
  })

  test('returns a relative link unchanged', () => {
    const href = '/banca/'

    const tagged = withUtm(href, { campaign: 'banca' })

    expect(tagged).toBe('/banca/')
  })

  test('returns a link that is not a web address unchanged', () => {
    const href = 'mailto:hola@cooperativa.example'

    const tagged = withUtm(href, { campaign: 'banca' })

    expect(tagged).toBe('mailto:hola@cooperativa.example')
  })
})
