import { expect, test } from '@playwright/test'
import { buildLlmsText } from '../../gatsby/llms'

const sectors = [
  {
    slug: { es: 'bicicletas', ca: 'bicicletes' },
    name: { es: 'Bicicletas', ca: 'Bicicletes' },
  },
]

const textPages = [
  {
    lang: 'es',
    slug: 'sobre',
    title: 'Sobre el proyecto',
    description: 'Quién hay detrás.',
  },
  {
    lang: 'ca',
    slug: 'sobre',
    title: 'Sobre el projecte',
    description: 'Qui hi ha al darrere.',
  },
  {
    lang: 'es',
    slug: 'borrador',
    title: 'Borrador',
    description: 'Una página que no se publica.',
    hidden: true,
  },
  {
    lang: 'ca',
    slug: 'esborrany',
    title: 'Esborrany',
    description: 'Una pàgina que no es publica.',
    hidden: true,
  },
]

test.describe('buildLlmsText', () => {
  test('starts with the title of the site', () => {
    const site = {
      locale: 'es',
      siteUrl: 'https://sitio.example',
      siteTitle: 'Sitio de ejemplo',
      sectors,
      textPages,
    }

    const text = buildLlmsText(site)

    expect(text.split('\n')[0]).toBe('# Sitio de ejemplo')
  })

  test('links the Spanish pages without a language prefix', () => {
    const site = {
      locale: 'es',
      siteUrl: 'https://sitio.example',
      siteTitle: 'Sitio de ejemplo',
      sectors,
      textPages,
    }

    const lines = buildLlmsText(site).split('\n')

    expect(lines.filter((line) => line.startsWith('- ['))).toEqual([
      '- [Todas las empresas](https://sitio.example/empresas/): Cada empresa lleva etiquetas para que juzgues por ti mismo: cooperativa, banca ética, renovable, local o multinacional. Las que tienen enlace de afiliado lo indican.',
      '- [Bicicletas](https://sitio.example/bicicletas/): Empresas del IBEX 35 en bicicletas y las alternativas que proponemos.',
      '- [Sobre el proyecto](https://sitio.example/sobre/): Quién hay detrás.',
      '- [Política de cookies](https://sitio.example/cookies/): Cómo mide las visitas No Más IBEX 35, sin cookies, y cómo cambiar tu elección.',
    ])
  })

  test('links the Catalan pages under the Catalan prefix', () => {
    const site = {
      locale: 'ca',
      siteUrl: 'https://sitio.example',
      siteTitle: 'Sitio de ejemplo',
      sectors,
      textPages,
    }

    const lines = buildLlmsText(site).split('\n')

    expect(lines.filter((line) => line.startsWith('- ['))).toEqual([
      "- [Totes les empreses](https://sitio.example/ca/empreses/): Cada empresa porta etiquetes perquè jutgis tu mateix: cooperativa, banca ètica, renovable, local o multinacional. Les que tenen enllaç d'afiliat ho indiquen.",
      "- [Bicicletes](https://sitio.example/ca/bicicletes/): Empreses de l'IBEX 35 en bicicletes i les alternatives que proposem.",
      '- [Sobre el projecte](https://sitio.example/ca/sobre/): Qui hi ha al darrere.',
      '- [Política de galetes](https://sitio.example/ca/cookies/): Com mesura les visites No Más IBEX 35, sense galetes, i com canviar la teva elecció.',
    ])
  })

  test('leaves out the hidden pages', () => {
    const site = {
      locale: 'es',
      siteUrl: 'https://sitio.example',
      siteTitle: 'Sitio de ejemplo',
      sectors,
      textPages,
    }

    const text = buildLlmsText(site)

    expect(text).not.toContain('Borrador')
  })

  test('leaves out the pages written in the other language', () => {
    const site = {
      locale: 'es',
      siteUrl: 'https://sitio.example',
      siteTitle: 'Sitio de ejemplo',
      sectors,
      textPages,
    }

    const text = buildLlmsText(site)

    expect(text).not.toContain('Sobre el projecte')
  })

  test('puts the sectors under the directory and the pages under the project', () => {
    const site = {
      locale: 'es',
      siteUrl: 'https://sitio.example',
      siteTitle: 'Sitio de ejemplo',
      sectors,
      textPages,
    }

    const headings = buildLlmsText(site)
      .split('\n')
      .filter((line) => line.startsWith('## '))

    expect(headings).toEqual(['## Todas las empresas', '## Sobre el proyecto'])
  })
})
