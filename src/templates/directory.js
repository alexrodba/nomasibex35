import React, { useState } from 'react'
import { graphql, Link } from 'gatsby'
import Layout from '../components/layout'
import Seo from '../components/Seo'
import bannerWebp from '../assets/images/banner.webp'
import CompanyCard from '../components/CompanyCard'
import Disclaimer from '../components/Disclaimer'
import { getDictionary, localizePath, pick } from '../i18n'
import { findReferral } from '../lib/referrals'

const TagFilter = ({ tags, selectedTag, onSelect, locale }) => {
  const t = getDictionary(locale)
  return (
    <div className="filter" role="group" aria-label={t.directory.filter}>
      <span className="filter-label">{t.directory.filter}:</span>
      <ul className="tags">
        <li>
          <button
            type="button"
            className={`tag ${selectedTag === '' ? 'is-active' : ''}`}
            onClick={() => onSelect('')}
            aria-pressed={selectedTag === ''}
          >
            {t.directory.all}
          </button>
        </li>
        {tags.map((tag) => (
          <li key={tag}>
            <button
              type="button"
              className={`tag tag-${tag} ${selectedTag === tag ? 'is-active' : ''}`}
              onClick={() => onSelect(tag)}
              aria-pressed={selectedTag === tag}
            >
              {t.tags[tag] || tag}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const DirectoryPage = ({ data, pageContext }) => {
  const { locale, alternates } = pageContext
  const t = getDictionary(locale)
  const [selectedTag, setSelectedTag] = useState('')
  const sectors = data.allSectorsYaml.nodes
  const companies = data.allCompaniesYaml.nodes
  const tags = Array.from(
    new Set(companies.flatMap((company) => company.tags))
  ).sort()
  const visibleCompanies = selectedTag
    ? companies.filter((company) => company.tags.includes(selectedTag))
    : companies

  return (
    <Layout locale={locale} alternates={alternates}>
      <section id="banner" className="style1">
        <div className="inner">
          <header className="major">
            <h1>{t.directory.title}</h1>
          </header>
          <div className="content">
            <p>{t.directory.banner}</p>
          </div>
        </div>
      </section>

      <div id="main">
        <section id="one">
          <div className="inner">
            <p>{t.directory.intro}</p>
            <TagFilter
              tags={tags}
              selectedTag={selectedTag}
              onSelect={setSelectedTag}
              locale={locale}
            />
          </div>
        </section>
        {sectors.map((sector) => {
          const sectorCompanies = visibleCompanies.filter(
            (company) => company.sector === sector.key
          )
          if (sectorCompanies.length === 0) return null
          return (
            <React.Fragment key={sector.key}>
              <section className="directory-sector">
                <div className="inner">
                  <header className="major">
                    <h2>
                      <Link
                        to={localizePath(locale, `/${pick(sector.slug, locale)}/`)}
                      >
                        {pick(sector.name, locale)}
                      </Link>
                    </h2>
                  </header>
                </div>
              </section>
              <section className="spotlights">
                {sectorCompanies.map((company) => (
                  <CompanyCard
                    key={company.slug}
                    company={company}
                    referral={findReferral(
                      data.allReferralsYaml.nodes,
                      company
                    )}
                    locale={locale}
                    page="directory"
                  />
                ))}
              </section>
            </React.Fragment>
          )
        })}
        {visibleCompanies.length === 0 && (
          <section>
            <div className="inner">
              <p>{t.directory.none}</p>
            </div>
          </section>
        )}
        <Disclaimer locale={locale} />
      </div>
    </Layout>
  )
}

export default DirectoryPage

export const Head = ({ pageContext }) => {
  const { locale, alternates } = pageContext
  const t = getDictionary(locale)
  return (
    <Seo
      title={t.directory.title}
      description={t.directory.intro}
      locale={locale}
      pathname={alternates[locale]}
      alternates={alternates}
      preloadImage={bannerWebp}
    />
  )
}

export const query = graphql`
  query DirectoryQuery {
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
      }
    }
    allCompaniesYaml(sort: { name: ASC }) {
      nodes {
        ...CompanyFields
      }
    }
    allReferralsYaml {
      nodes {
        key
        status
        url
        program
      }
    }
  }
`
