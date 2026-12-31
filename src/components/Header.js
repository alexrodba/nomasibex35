import React from 'react'
import PropTypes from 'prop-types'
import { Link } from 'gatsby'
import { getDictionary, localizePath, otherLocale } from '../i18n'

const Header = ({
  locale,
  alternates,
  isMenuVisible,
  onOpenMenu,
  menuButtonRef,
}) => {
  const t = getDictionary(locale)
  const other = otherLocale(locale)
  const otherShortName = getDictionary(other).short
  const otherPath =
    (alternates && alternates[other]) || localizePath(other, '/')
  return (
    <header id="header" className="alt">
      <Link to={localizePath(locale, '/')} className="logo">
        <span>{locale === 'ca' ? 'NO MÉS' : 'NO MÁS'}</span>{' '}
        <strong>IBEX 35</strong>
      </Link>
      <nav>
        <Link
          to={otherPath}
          className="lang-switch"
          hrefLang={other}
          lang={other}
          aria-label={`${otherShortName}, ${t.nav.languageLabel}: ${t.switchTo}`}
          title={t.switchTo}
        >
          {otherShortName}
        </Link>
        <button
          type="button"
          className="menu-link"
          ref={menuButtonRef}
          aria-controls="menu"
          aria-expanded={isMenuVisible}
          onClick={onOpenMenu}
        >
          {t.nav.menu}
        </button>
      </nav>
    </header>
  )
}

Header.propTypes = {
  locale: PropTypes.string.isRequired,
  alternates: PropTypes.object,
  isMenuVisible: PropTypes.bool.isRequired,
  onOpenMenu: PropTypes.func.isRequired,
  menuButtonRef: PropTypes.object.isRequired,
}

export default Header
