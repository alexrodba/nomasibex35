import { expect, test } from './fixtures'

/** Every JSON-LD block of a page, parsed. */
function readStructuredData(html) {
  const scripts = html.matchAll(
    /<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs
  )
  return Array.from(scripts, ([, json]) => JSON.parse(json))
}

/** The links of an llms.txt file that the local server does not answer with 200. */
async function findBrokenLinks(page, text) {
  const brokenLinks = []
  for (const [link] of text.matchAll(/https:\/\/nomasibex35\.com[^)\s]*/g)) {
    const path = link.replace('https://nomasibex35.com', '')
    const response = await page.request.get(path)
    if (response.status() !== 200) brokenLinks.push(link)
  }
  return brokenLinks
}

test('declares language, canonical address and translations of a Spanish sector', async ({
  page,
}) => {
  const response = await page.request.get('/energia/')
  const html = await response.text()

  expect(response.status()).toBe(200)
  expect(html).toContain('<html lang="es"')
  expect(html).toContain(
    '<link rel="canonical" href="https://nomasibex35.com/energia/"'
  )
  expect(html).toContain(
    '<link rel="alternate" hrefLang="es" href="https://nomasibex35.com/energia/"'
  )
  expect(html).toContain(
    '<link rel="alternate" hrefLang="ca" href="https://nomasibex35.com/ca/energia/"'
  )
  expect(html).toContain(
    '<link rel="alternate" hrefLang="x-default" href="https://nomasibex35.com/energia/"'
  )
  expect(html.match(/<link rel="canonical"/g)).toHaveLength(1)
  expect(html.match(/<link rel="alternate"/g)).toHaveLength(3)
})

test('declares language, canonical address and translations of a Catalan sector', async ({
  page,
}) => {
  const response = await page.request.get('/ca/energia/')
  const html = await response.text()

  expect(response.status()).toBe(200)
  expect(html).toContain('<html lang="ca"')
  expect(html).toContain(
    '<link rel="canonical" href="https://nomasibex35.com/ca/energia/"'
  )
  expect(html).toContain(
    '<link rel="alternate" hrefLang="es" href="https://nomasibex35.com/energia/"'
  )
  expect(html).toContain(
    '<link rel="alternate" hrefLang="ca" href="https://nomasibex35.com/ca/energia/"'
  )
  expect(html).toContain(
    '<link rel="alternate" hrefLang="x-default" href="https://nomasibex35.com/energia/"'
  )
  expect(html.match(/<link rel="canonical"/g)).toHaveLength(1)
  expect(html.match(/<link rel="alternate"/g)).toHaveLength(3)
})

test('links translated addresses that differ between languages', async ({
  page,
}) => {
  const response = await page.request.get('/ca/habitatge/')
  const html = await response.text()

  expect(html).toContain(
    '<link rel="canonical" href="https://nomasibex35.com/ca/habitatge/"'
  )
  expect(html).toContain(
    '<link rel="alternate" hrefLang="es" href="https://nomasibex35.com/vivienda/"'
  )
  expect(html).toContain(
    '<link rel="alternate" hrefLang="x-default" href="https://nomasibex35.com/vivienda/"'
  )
})

test('describes a Spanish sector and its companies as structured data', async ({
  page,
}) => {
  const response = await page.request.get('/energia/')
  const structuredData = readStructuredData(await response.text())

  expect(structuredData).toHaveLength(1)
  const [{ '@graph': graph }] = structuredData
  expect(graph.map((node) => node['@type'])).toEqual([
    'WebSite',
    'Organization',
    'WebPage',
    'ItemList',
  ])
  expect(graph[0].isBasedOn.name).toBe('Forty')
  expect(graph[0].isBasedOn.creator.name).toBe('HTML5 UP')
  expect(graph[2].url).toBe('https://nomasibex35.com/energia/')
  expect(graph[2].inLanguage).toBe('es')
  expect(graph[2].mainEntity).toEqual({
    '@id': 'https://nomasibex35.com/energia/#list',
  })
  expect(graph[3]['@id']).toBe('https://nomasibex35.com/energia/#list')
  expect(
    graph[3].itemListElement.map((element) => element.item.name)
  ).toContain('Som Energia')
})

test('describes a Catalan sector and its companies as structured data', async ({
  page,
}) => {
  const response = await page.request.get('/ca/energia/')
  const structuredData = readStructuredData(await response.text())

  expect(structuredData).toHaveLength(1)
  const [{ '@graph': graph }] = structuredData
  expect(graph.map((node) => node['@type'])).toEqual([
    'WebSite',
    'Organization',
    'WebPage',
    'ItemList',
  ])
  expect(graph[0].isBasedOn.name).toBe('Forty')
  expect(graph[0].isBasedOn.creator.name).toBe('HTML5 UP')
  expect(graph[2].url).toBe('https://nomasibex35.com/ca/energia/')
  expect(graph[2].inLanguage).toBe('ca')
  expect(graph[2].mainEntity).toEqual({
    '@id': 'https://nomasibex35.com/ca/energia/#list',
  })
  expect(graph[3]['@id']).toBe('https://nomasibex35.com/ca/energia/#list')
  expect(
    graph[3].itemListElement.map((element) => element.item.name)
  ).toContain('Som Energia')
})

for (const path of [
  '/',
  '/ca/',
  '/otros/',
  '/ca/altres/',
  '/empresas/',
  '/ca/empreses/',
  '/sobre/',
  '/ca/sobre/',
  '/cookies/',
  '/ca/cookies/',
]) {
  test(`has exactly one block of structured data on ${path}`, async ({
    page,
  }) => {
    const response = await page.request.get(path)
    const structuredData = readStructuredData(await response.text())

    expect(structuredData).toHaveLength(1)
    const [{ '@graph': graph }] = structuredData
    expect(graph.map((node) => node['@type'])).toEqual([
      'WebSite',
      'Organization',
      'WebPage',
    ])
    expect(graph[0].isBasedOn.name).toBe('Forty')
    expect(graph[2].url).toBe(`https://nomasibex35.com${path}`)
  })
}

test('points robots to the sitemap', async ({ page }) => {
  const response = await page.request.get('/robots.txt')
  const robots = await response.text()

  expect(response.status()).toBe(200)
  expect(robots).toContain('User-agent: *')
  expect(robots).toContain('Sitemap: https://nomasibex35.com/sitemap-index.xml')
})

test('lists the pages of both languages in the sitemap', async ({ page }) => {
  const indexResponse = await page.request.get('/sitemap-index.xml')
  const sitemapResponse = await page.request.get('/sitemap-0.xml')
  const sitemap = await sitemapResponse.text()

  expect(await indexResponse.text()).toContain(
    '<loc>https://nomasibex35.com/sitemap-0.xml</loc>'
  )
  expect(sitemapResponse.status()).toBe(200)
  expect(sitemap).toContain('<loc>https://nomasibex35.com/</loc>')
  expect(sitemap).toContain('<loc>https://nomasibex35.com/energia/</loc>')
  expect(sitemap).toContain('<loc>https://nomasibex35.com/ca/energia/</loc>')
  expect(sitemap).toContain('<loc>https://nomasibex35.com/ca/empreses/</loc>')
})

test('leaves redirects, the not-found page and hidden pages out of the sitemap', async ({
  page,
}) => {
  const response = await page.request.get('/sitemap-0.xml')
  const sitemap = await response.text()

  expect(sitemap).not.toContain('/energy/')
  expect(sitemap).not.toContain('/others/')
  expect(sitemap).not.toContain('404')
  expect(sitemap).not.toContain('transparencia')
})

test('offers a Spanish llms.txt whose links all lead to a page', async ({
  page,
}) => {
  const response = await page.request.get('/llms.txt')
  const text = await response.text()

  const brokenLinks = await findBrokenLinks(page, text)

  expect(response.status()).toBe(200)
  expect(text).toContain('# No Más IBEX 35')
  expect(text).toContain('- [Energéticas](https://nomasibex35.com/energia/):')
  expect(text).toContain('- [Sobre el proyecto](https://nomasibex35.com/sobre/):')
  expect(text).not.toContain('transparencia')
  expect(brokenLinks).toEqual([])
})

test('offers a Catalan llms.txt whose links all lead to a page', async ({
  page,
}) => {
  const response = await page.request.get('/ca/llms.txt')
  const text = await response.text()

  const brokenLinks = await findBrokenLinks(page, text)

  expect(response.status()).toBe(200)
  expect(text).toContain('# No Más IBEX 35')
  expect(text).toContain(
    '- [Energètiques](https://nomasibex35.com/ca/energia/):'
  )
  expect(text).toContain(
    '- [Sobre el projecte](https://nomasibex35.com/ca/sobre/):'
  )
  expect(text).not.toContain('transparencia')
  expect(brokenLinks).toEqual([])
})
