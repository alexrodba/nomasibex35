const { getDictionary, localizePath } = require('../src/i18n/index.js')

/**
 * The text of llms.txt in one language: an index of the site for language
 * models. Every sentence is one the site already publishes.
 */
function buildLlmsText({ locale, siteUrl, siteTitle, sectors, textPages }) {
  const dictionary = getDictionary(locale)
  const link = (path, title, description) =>
    `- [${title}](${siteUrl}${localizePath(locale, path)}): ${description}`

  const sectorLinks = sectors.map((sector) =>
    link(
      `/${sector.slug[locale]}/`,
      sector.name[locale],
      dictionary.seo.sectorDescription(sector.name[locale])
    )
  )
  const textPageLinks = textPages
    .filter((page) => page.lang === locale && !page.hidden)
    .map((page) => link(`/${page.slug}/`, page.title, page.description))

  return [
    `# ${siteTitle}`,
    '',
    `> ${dictionary.seo.description}`,
    '',
    dictionary.sector.disclaimer,
    '',
    `## ${dictionary.directory.title}`,
    '',
    link(
      `/${dictionary.slugs.directory}/`,
      dictionary.directory.title,
      dictionary.directory.intro
    ),
    ...sectorLinks,
    '',
    `## ${dictionary.nav.about}`,
    '',
    ...textPageLinks,
    link(
      `/${dictionary.slugs.cookies}/`,
      dictionary.cookies.title,
      dictionary.cookies.description
    ),
    '',
  ].join('\n')
}

module.exports = { buildLlmsText }
