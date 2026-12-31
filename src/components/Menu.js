import React, { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { graphql, Link, useStaticQuery } from 'gatsby'
import { getDictionary, localizePath, pick } from '../i18n'

const Menu = ({ locale, isVisible, onClose }) => {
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
    const closeOnEscape = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isVisible, onClose])

  return (
    <nav id="menu" aria-label={t.nav.menu} aria-hidden={!isVisible}>
      <div className="inner">
        <ul className="links">
          {items.map(([to, label]) => (
            <li key={to}>
              <Link onClick={onClose} to={to}>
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
        onClick={onClose}
      >
        {t.nav.close}
      </button>
    </nav>
  )
}

Menu.propTypes = {
  locale: PropTypes.string.isRequired,
  isVisible: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
}

export default Menu
