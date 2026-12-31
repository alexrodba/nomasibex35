// Cloudflare Web Analytics is loaded only after the visitor accepts it. The
// choice is kept in localStorage so the banner is shown once.

const CONSENT_KEY = 'nmi35-cloudflare-consent'
export const GRANTED = 'granted'
export const DENIED = 'denied'

// The earlier choice was about Google Analytics, so it says nothing about
// Cloudflare: it is deleted and the visitor is asked again.
const GOOGLE_CONSENT_KEY = 'nmi35-consent'
const GOOGLE_COOKIE_NAME = /^_ga(_|$)/

let loaded = false

export function getStoredConsent() {
  try {
    return window.localStorage.getItem(CONSENT_KEY)
  } catch {
    return null
  }
}

export function storeConsent(value) {
  try {
    window.localStorage.setItem(CONSENT_KEY, value)
  } catch {
    // private mode or storage blocked: the banner will show again next visit
  }
}

export function clearConsent() {
  try {
    window.localStorage.removeItem(CONSENT_KEY)
  } catch {
    // storage blocked: there is no stored choice to forget
  }
}

export function loadAnalytics(siteToken) {
  if (loaded || !siteToken || typeof window === 'undefined') return
  loaded = true
  // Cloudflare counts the first page and, by watching the browser history,
  // every page the visitor opens after it.
  const script = document.createElement('script')
  script.type = 'module'
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  script.dataset.cfBeacon = JSON.stringify({ token: siteToken })
  document.head.appendChild(script)
}

/** Google set its cookies on the widest domain it could, so each parent domain is tried. */
function deleteCookie(name) {
  const expired = `${name}=; Max-Age=0; path=/`
  document.cookie = expired
  const labels = window.location.hostname.split('.')
  for (let i = 0; i < labels.length - 1; i++) {
    document.cookie = `${expired}; domain=${labels.slice(i).join('.')}`
  }
}

/** Deletes what Google Analytics left in the browsers of returning visitors. */
export function removeGoogleAnalyticsLeftovers() {
  try {
    window.localStorage.removeItem(GOOGLE_CONSENT_KEY)
  } catch {
    // storage blocked: there is no earlier choice to delete
  }
  document.cookie
    .split('; ')
    .map((cookie) => cookie.split('=')[0])
    .filter((name) => GOOGLE_COOKIE_NAME.test(name))
    .forEach(deleteCookie)
}
