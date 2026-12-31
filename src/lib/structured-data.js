const SITE_NAME = 'No Más IBEX 35'

/**
 * The single JSON-LD graph of a page: the site, who publishes it, the page and,
 * where there is one, the list the page is about.
 */
export function buildPageGraph({
  siteUrl,
  siteDescription,
  repository,
  url,
  title,
  description,
  locale,
  mainEntity,
}) {
  const websiteId = `${siteUrl}/#website`
  const organizationId = `${siteUrl}/#organization`
  const mainEntityId = `${url}#list`

  const graph = [
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${siteUrl}/`,
      name: SITE_NAME,
      description: siteDescription,
      inLanguage: ['es', 'ca'],
      publisher: { '@id': organizationId },
      // Credit required by the licence of the template.
      isBasedOn: {
        '@type': 'CreativeWork',
        name: 'Forty',
        url: 'https://html5up.net/forty',
        creator: {
          '@type': 'Organization',
          name: 'HTML5 UP',
          url: 'https://html5up.net',
        },
        license: 'https://creativecommons.org/licenses/by/3.0/',
      },
    },
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: SITE_NAME,
      url: siteUrl,
      logo: `${siteUrl}/favicon.svg`,
      sameAs: [repository],
    },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: locale,
      isPartOf: { '@id': websiteId },
      ...(mainEntity && { mainEntity: { '@id': mainEntityId } }),
    },
  ]
  if (mainEntity) graph.push({ ...mainEntity, '@id': mainEntityId })

  return { '@context': 'https://schema.org', '@graph': graph }
}

/** JSON for a script tag: an escaped "<" cannot close the tag early. */
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
