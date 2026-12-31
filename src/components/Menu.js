import React, { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { graphql, Link, useStaticQuery } from 'gatsby'
import { getDictionary, localizePath, pick } from '../i18n'

const Menu = ({ locale, isVisible, onNavigate, onDismiss }) => {
  const closeButtonRef = useRef(null)
  const t = getDictionary(locale)
  const data = useStaticQuery(graphql`
    query MenuSectors {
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
    }
  `)
  const items = [
    [localizePath(locale, '/'), t.nav.home],
    ...data.allSectorsYaml.nodes.map((sector) => [
      localizePath(locale, `/${pick(sector.slug, locale)}/`),
      pick(sector.name, locale),
    ]),
    [localizePath(locale, `/${t.slugs.directory}/`), t.nav.directory],
    [localizePath(locale, `/${t.slugs.about}/`), t.nav.about],
  ]

  useEffect(() => {
    if (!isVisible) return undefined
    closeButtonRef.current.focus()
    const dismissOnEscape = (e) => {
      if (e.key === 'Escape') onDismiss()
    }
    document.addEventListener('keydown', dismissOnEscape)
    return () => document.removeEventListener('keydown', dismissOnEscape)
  }, [isVisible, onDismiss])

  return (
    <nav id="menu" aria-label={t.nav.menu} aria-hidden={!isVisible}>
      <div className="inner">
        <ul className="links">
          {items.map(([to, label]) => (
            <li key={to}>
              <Link onClick={onNavigate} to={to}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        className="close"
        ref={closeButtonRef}
        onClick={onDismiss}
      >
        {t.nav.close}
      </button>
    </nav>
  )
}

Menu.propTypes = {
  locale: PropTypes.string.isRequired,
  isVisible: PropTypes.bool.isRequired,
  onNavigate: PropTypes.func.isRequired,
  onDismiss: PropTypes.func.isRequired,
}

export default Menu
