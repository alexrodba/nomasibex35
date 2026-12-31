import React, { useCallback, useEffect, useRef, useState } from 'react'

import '@fontsource/source-sans-3/latin-300.css'
import '@fontsource/source-sans-3/latin-300-italic.css'
import '@fontsource/source-sans-3/latin-600.css'
import '@fontsource/source-sans-3/latin-600-italic.css'
import '../assets/scss/main.scss'
import Header from './Header'
import Menu from './Menu'
import Footer from './Footer'
import ConsentBanner from './ConsentBanner'
import { DEFAULT_LOCALE, getDictionary } from '../i18n'

const Layout = ({ children, locale = DEFAULT_LOCALE, alternates }) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const menuButtonRef = useRef(null)
  const wasMenuDismissedRef = useRef(false)

  useEffect(() => {
    // Let the first paint happen with the "is-loading" class so the banner
    // transitions in, then remove it.
    const id = window.requestAnimationFrame(() => setIsLoading(false))
    return () => window.cancelAnimationFrame(id)
  }, [])

  useEffect(() => {
    // Only possible once the page behind the menu is no longer inert.
    if (isMenuVisible || !wasMenuDismissedRef.current) return
    wasMenuDismissedRef.current = false
    menuButtonRef.current.focus()
  }, [isMenuVisible])

  const openMenu = () => setIsMenuVisible(true)
  const closeMenu = () => setIsMenuVisible(false)
  const dismissMenu = useCallback(() => {
    wasMenuDismissedRef.current = true
    setIsMenuVisible(false)
  }, [])

  return (
    <div
      className={`body ${isLoading ? 'is-loading' : ''} ${isMenuVisible ? 'is-menu-visible' : ''}`}
    >
      <a href="#content" className="skip-link" inert={isMenuVisible}>
        {getDictionary(locale).nav.skipToContent}
      </a>
      {/* Before the page, so that keyboard and screen reader users meet it first. */}
      <ConsentBanner locale={locale} inert={isMenuVisible} />
      <div id="wrapper" inert={isMenuVisible}>
        <Header
          locale={locale}
          alternates={alternates}
          isMenuVisible={isMenuVisible}
          onOpenMenu={openMenu}
          menuButtonRef={menuButtonRef}
        />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <Footer locale={locale} />
      </div>
      <Menu
        locale={locale}
        isVisible={isMenuVisible}
        onNavigate={closeMenu}
        onDismiss={dismissMenu}
      />
    </div>
  )
}

export default Layout
