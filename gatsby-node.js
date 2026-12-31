const fs = require('fs')
const path = require('path')
const { addPolicyToPages } = require('./gatsby/content-security-policy')
const { buildLlmsText } = require('./gatsby/llms')
const { findContentProblems } = require('./gatsby/validate-content')
const {
  getDictionary,
  LOCALES,
  localizePath,
  otherLocale,
} = require('./src/i18n/index.js')

// Old URLs (2020 site) -> sector key
// Keep in sync with the sitemap exclusions in gatsby-config.js.
const LEGACY_PATHS = {
  '/energy/': 'energia',
  '/banking/': 'banca',
  '/telcos/': 'telefonia',
  '/realestate/': 'vivienda',
  '/services/': 'servicios',
  '/consumer/': 'consumo',
  '/tourism/': 'turismo',
  '/others/': 'otros',
}

exports.createSchemaCustomization = ({ actions }) => {
  actions.createTypes(`
    type LocalizedString {
      es: String!
      ca: String!
    }
    type SectorsYaml implements Node @dontInfer {
      key: String!
      order: Int!
      style: String
      slug: LocalizedString!
      name: LocalizedString!
      tagline: LocalizedString!
      heading: LocalizedString!
      banner: LocalizedString!
      note: LocalizedString
      image: File @fileByRelativePath
    }
    type Ibex35Yaml implements Node @dontInfer {
      name: String!
      sector: String!
      note: LocalizedString
    }
    type CompanyCta {
      url: String!
      referral: String
    }
    type CompaniesYaml implements Node @dontInfer {
      slug: String!
      name: String!
      sector: String!
      website: String!
      ownership: String!
      owner: String
      hq: String
      tags: [String!]!
      description: LocalizedString!
      warning: LocalizedString
      cta: CompanyCta!
      image: File @fileByRelativePath
      imageCredit: String
      imageSource: String
      lastVerified: Date! @dateformat
    }
    type ReferralsYaml implements Node @dontInfer {
      key: String!
      company: String!
      type: String!
      status: String!
      program: String
      url: String
      reward: String
      notes: String
    }
  `)
}

exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createPage } = actions
  const result = await graphql(`
    {
      sectors: allSectorsYaml(sort: { order: ASC }) {
        nodes {
          key
          slug {
            es
            ca
          }
        }
      }
      companies: allCompaniesYaml {
        nodes {
          slug
          name
          sector
          owner
          lastVerified
          cta {
            referral
          }
        }
      }
      ibex: allIbex35Yaml {
        nodes {
          name
          sector
        }
      }
      referrals: allReferralsYaml {
        nodes {
          key
          status
        }
      }
      pages: allMarkdownRemark {
        nodes {
          id
          frontmatter {
            slug
            lang
            alternate
            hidden
          }
        }
      }
    }
  `)
  if (result.errors) {
    reporter.panicOnBuild('GraphQL query failed', result.errors)
    return
  }
  const { sectors, companies, ibex, referrals, pages } = result.data

  reportContentProblems(
    findContentProblems({
      sectors: sectors.nodes,
      companies: companies.nodes,
      ibexCompanies: ibex.nodes,
      referrals: referrals.nodes,
    }),
    reporter
  )

  for (const locale of LOCALES) {
    createInterfacePages(createPage, locale)
    createSectorPages(createPage, locale, sectors.nodes)
  }
  createTextPages(createPage, pages.nodes)
  createLegacyRedirects(createPage, sectors.nodes)
}

exports.onPostBuild = async ({ graphql, reporter }) => {
  addPolicyToPages(path.join(__dirname, 'public'), {
    usesAnalytics: Boolean(process.env.GATSBY_CLOUDFLARE_TOKEN),
  })

  const result = await graphql(`
    {
      site {
        siteMetadata {
          title
          siteUrl
        }
      }
      sectors: allSectorsYaml(sort: { order: ASC }) {
        nodes {
          slug {
            es
            ca
          }
          name {
            es
            ca
          }
        }
      }
      pages: allMarkdownRemark(sort: { frontmatter: { slug: ASC } }) {
        nodes {
          frontmatter {
            slug
            lang
            hidden
            title
            description
          }
        }
      }
    }
  `)
  if (result.errors) {
    reporter.panicOnBuild('GraphQL query for llms.txt failed', result.errors)
    return
  }
  const { site, sectors, pages } = result.data
  for (const locale of LOCALES) {
    const text = buildLlmsText({
      locale,
      siteUrl: site.siteMetadata.siteUrl,
      siteTitle: site.siteMetadata.title,
      sectors: sectors.nodes,
      textPages: pages.nodes.map((page) => page.frontmatter),
    })
    fs.writeFileSync(
      path.join('public', localizePath(locale, '/llms.txt')),
      text
    )
  }
}

/** The path of the same page in every language. */
function buildAlternates(pathFor) {
  return Object.fromEntries(LOCALES.map((locale) => [locale, pathFor(locale)]))
}

function sectorPath(locale, sector) {
  return localizePath(locale, `/${sector.slug[locale]}/`)
}

/** The pages whose text lives in src/i18n: home, directory and cookies. */
function createInterfacePages(createPage, locale) {
  const pathsByTemplate = {
    home: () => '/',
    directory: (slugs) => `/${slugs.directory}/`,
    cookies: (slugs) => `/${slugs.cookies}/`,
  }
  for (const [template, pathFor] of Object.entries(pathsByTemplate)) {
    const alternates = buildAlternates((alternateLocale) =>
      localizePath(
        alternateLocale,
        pathFor(getDictionary(alternateLocale).slugs)
      )
    )
    createPage({
      path: alternates[locale],
      component: path.resolve(`./src/templates/${template}.js`),
      context: { locale, alternates },
    })
  }
}

function createSectorPages(createPage, locale, sectors) {
  for (const sector of sectors) {
    createPage({
      path: sectorPath(locale, sector),
      component: path.resolve('./src/templates/sector.js'),
      context: {
        locale,
        sectorKey: sector.key,
        alternates: buildAlternates((alternateLocale) =>
          sectorPath(alternateLocale, sector)
        ),
      },
    })
  }
}

/** Markdown pages: one file per language, linked through frontmatter.alternate (slug in the other language). */
function createTextPages(createPage, pages) {
  for (const page of pages) {
    const { slug, lang, alternate, hidden } = page.frontmatter
    if (!slug || !lang || hidden) continue
    const other = otherLocale(lang)
    const pagePath = localizePath(lang, `/${slug}/`)
    createPage({
      path: pagePath,
      component: path.resolve('./src/templates/page.js'),
      context: {
        locale: lang,
        id: page.id,
        alternates: {
          [lang]: pagePath,
          [other]: localizePath(other, `/${alternate || slug}/`),
        },
      },
    })
  }
}

/** Tiny pages with a meta refresh, because GitHub Pages has no server redirects. */
function createLegacyRedirects(createPage, sectors) {
  for (const [legacyPath, sectorKey] of Object.entries(LEGACY_PATHS)) {
    const sector = sectors.find(({ key }) => key === sectorKey)
    if (!sector) continue
    createPage({
      path: legacyPath,
      component: path.resolve('./src/templates/redirect.js'),
      context: { to: sectorPath('es', sector) },
    })
  }
}

/** Broken content stops a production build. In development it only warns. */
function reportContentProblems(problems, reporter) {
  if (problems.length === 0) return
  const message = `Content validation failed:\n  - ${problems.join('\n  - ')}`
  if (process.env.NODE_ENV === 'production') reporter.panicOnBuild(message)
  else reporter.warn(message)
}
