import { expect, test } from '@playwright/test'
import {
  buildPageGraph,
  serializeJsonLd,
} from '../../src/lib/structured-data'

const page = {
  siteUrl: 'https://sitio.example',
  siteDescription: 'Alternativas a las grandes empresas',
  repository: 'https://codigo.example/sitio',
  url: 'https://sitio.example/banca/',
  title: 'Banca',
  description: 'Alternativas en banca',
  locale: 'es',
}

test.describe('buildPageGraph', () => {
  test('describes the site, who publishes it and the page in one graph', () => {
    const details = page

    const data = buildPageGraph(details)

    expect(data['@context']).toBe('https://schema.org')
    expect(data['@graph'].map((node) => node['@type'])).toEqual([
      'WebSite',
      'Organization',
      'WebPage',
    ])
  })

  test('names the organization as the publisher of the site', () => {
    const details = page

    const [website, organization] = buildPageGraph(details)['@graph']

    expect(website.publisher).toEqual({
      '@id': 'https://sitio.example/#organization',
    })
    expect(organization).toEqual({
      '@type': 'Organization',
      '@id': 'https://sitio.example/#organization',
      name: 'No Más IBEX 35',
      url: 'https://sitio.example',
      logo: 'https://sitio.example/favicon.svg',
      sameAs: ['https://codigo.example/sitio'],
    })
  })

  test('credits the template the design is based on', () => {
    const details = page

    const [website] = buildPageGraph(details)['@graph']

    expect(website.isBasedOn).toEqual({
      '@type': 'CreativeWork',
      name: 'Forty',
      url: 'https://html5up.net/forty',
      creator: {
        '@type': 'Organization',
        name: 'HTML5 UP',
        url: 'https://html5up.net',
      },
      license: 'https://creativecommons.org/licenses/by/3.0/',
    })
  })

  test('describes the page as part of the site, in its language', () => {
    const details = page

    const webPage = buildPageGraph(details)['@graph'][2]

    expect(webPage).toEqual({
      '@type': 'WebPage',
      '@id': 'https://sitio.example/banca/#webpage',
      url: 'https://sitio.example/banca/',
      name: 'Banca',
      description: 'Alternativas en banca',
      inLanguage: 'es',
      isPartOf: { '@id': 'https://sitio.example/#website' },
    })
  })

  test('links the page to its list by id', () => {
    const details = {
      ...page,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Banca Clara' },
        ],
      },
    }

    const graph = buildPageGraph(details)['@graph']

    expect(graph[2].mainEntity).toEqual({
      '@id': 'https://sitio.example/banca/#list',
    })
    expect(graph[3]).toEqual({
      '@type': 'ItemList',
      '@id': 'https://sitio.example/banca/#list',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Banca Clara' },
      ],
    })
  })
})

test.describe('serializeJsonLd', () => {
  test('escapes a closing script tag so it cannot end the block early', () => {
    const data = { name: '</script><script>alert(1)</script>' }

    const json = serializeJsonLd(data)

    expect(json).toBe(
      '{"name":"\\u003c/script>\\u003cscript>alert(1)\\u003c/script>"}'
    )
  })

  test('gives back the same data when it is parsed', () => {
    const data = { name: '</script>' }

    const json = serializeJsonLd(data)

    expect(JSON.parse(json)).toEqual({ name: '</script>' })
  })
})
