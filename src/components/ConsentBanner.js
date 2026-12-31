import React, { useState, useSyncExternalStore } from 'react'
import { Link } from 'gatsby'
import {
  DENIED,
  getStoredConsent,
  GRANTED,
  loadAnalytics,
  storeConsent,
} from '../lib/analytics'
import { getDictionary, localizePath } from '../i18n'

const SITE_TOKEN = process.env.GATSBY_CLOUDFLARE_TOKEN || ''

// The stored choice only changes through this banner, or on a page that reloads.
const subscribeToNothing = () => () => {}
const hasNoStoredChoice = () => !getStoredConsent()
// The built HTML never includes the banner: only the browser knows the choice.
const hasNoStoredChoiceOnServer = () => false

const ConsentBanner = ({ locale, inert }) => {
  const t = getDictionary(locale)
  const [isDecided, setIsDecided] = useState(false)
  const isChoicePending = useSyncExternalStore(
    subscribeToNothing,
    hasNoStoredChoice,
    hasNoStoredChoiceOnServer
  )

  if (!SITE_TOKEN || isDecided || !isChoicePending) return null

  const decide = (value) => {
    storeConsent(value)
    setIsDecided(true)
    if (value === GRANTED) loadAnalytics(SITE_TOKEN)
  }

  return (
    <section
      className="consent-banner"
      aria-label={t.consent.label}
      inert={inert}
    >
      <p>
        {t.consent.text}{' '}
        <Link to={localizePath(locale, `/${t.slugs.cookies}/`)}>
          {t.consent.more}
        </Link>
        .
      </p>
      <ul className="actions">
        <li>
          <button
            type="button"
            className="button"
            onClick={() => decide(DENIED)}
          >
            {t.consent.reject}
          </button>
        </li>
        <li>
          <button
            type="button"
            className="button special"
            onClick={() => decide(GRANTED)}
          >
            {t.consent.accept}
          </button>
        </li>
      </ul>
    </section>
  )
}

export default ConsentBanner
