import React from 'react'
import { graphql, Link } from 'gatsby'
import { GatsbyImage, getImage } from 'gatsby-plugin-image'
import Layout from '../components/layout'
import Seo from '../components/Seo'
import bannerWebp from '../assets/images/banner.webp'
import { getDictionary, localizePath, pick } from '../i18n'

const SectorTile = ({ sector, companyCount, locale }) => {
  const path = localizePath(locale, `/${pick(sector.slug, locale)}/`)
  const image = sector.image && getImage(sector.image)
  return (
    <article>
      {image && (
        <GatsbyImage
          image={image}
          alt=""
          className="tile-bg"
          objectFit="cover"
        />
      )}
      <header className="major">
        <h2>
          <Link to={path}>{pick(sector.name, locale)}</Link>
        </h2>
        <p>
          {pick(sector.tagline, locale)}
          {companyCount > 0 && <span className="count"> · {companyCount}</span>}
        </p>
      </header>
      {/* Makes the whole tile clickable. The heading already has this link. */}
      <Link to={path} className="link primary" tabIndex={-1} aria-hidden="true" />
    </article>
  )
}

const HomePage = ({ data, pageContext }) => {
  const { locale, alternates } = pageContext
  const t = getDictionary(locale)
  const sectors = data.allSectorsYaml.nodes
  const counts = Object.fromEntries(
    data.allCompaniesYaml.group.map((group) => [
      group.fieldValue,
      group.totalCount,
    ])
  )

  return (
    <Layout locale={locale} alternates={alternates}>
      <section id="banner" className="major">
        <div className="inner">
          <header className="major">
            <h1>{t.home.title}</h1>
          </header>
          <div className="content">
            <p>{t.home.subtitle}</p>
            <ul className="actions">
              <li>
                <a href="#one" className="button next scrolly">
                  {t.home.start}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <div id="main">
        <section id="one" className="tiles">
          {sectors.map((sector) => (
            <SectorTile
              key={sector.key}
              sector={sector}
              companyCount={counts[sector.key] || 0}
              locale={locale}
            />
          ))}
        </section>
        <section id="two">
          <div className="inner">
            <header className="major">
              <h2>{t.home.allHeading}</h2>
            </header>
            <p>{t.home.allText}</p>
            <ul className="actions">
              <li>
                <Link
                  to={localizePath(locale, `/${t.slugs.directory}/`)}
                  className="button next"
                >
                  {t.home.allButton}
                </Link>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </Layout>
  )
}

export default HomePage

export const Head = ({ pageContext }) => {
  const { locale, alternates } = pageContext
  return (
    <Seo
      locale={locale}
      pathname={alternates[locale]}
      alternates={alternates}
      image={`/og/${locale}-home.jpg`}
      preloadImage={bannerWebp}
    />
  )
}

export const query = graphql`
  query HomeQuery {
    allSectorsYaml(sort: { order: ASC }) {
      nodes {
        key
        slug {
          es
          ca
        }
        name {
          es
          ca
        }
        tagline {
          es
          ca
        }
        image {
          childImageSharp {
            gatsbyImageData(
              width: 800
              layout: CONSTRAINED
              formats: [AUTO, WEBP]
              quality: 70
            )
          }
        }
      }
    }
    allCompaniesYaml {
      group(field: { sector: SELECT }) {
        fieldValue
        totalCount
      }
    }
  }
`
