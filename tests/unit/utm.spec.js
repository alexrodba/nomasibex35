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
})
