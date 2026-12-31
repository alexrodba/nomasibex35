import { expect, test } from '@playwright/test'

const analyticsPath = require.resolve('../../src/lib/analytics')

/** The module remembers that it has loaded, so each test needs its own copy. */
function loadFreshAnalytics() {
  delete require.cache[analyticsPath]
  return require(analyticsPath)
}

function fakeBrowser() {
  const stored = new Map()
  const scripts = []
  globalThis.window = {
    localStorage: {
      getItem: (key) => (stored.has(key) ? stored.get(key) : null),
      setItem: (key, value) => stored.set(key, value),
      removeItem: (key) => stored.delete(key),
    },
  }
  globalThis.document = {
    createElement: (tagName) => ({ tagName, dataset: {} }),
    head: { appendChild: (element) => scripts.push(element) },
  }
  return { stored, scripts }
}

function fakeBrowserWithBlockedStorage() {
  const blocked = () => {
    throw new Error('storage is blocked')
  }
  fakeBrowser()
  globalThis.window.localStorage = {
    getItem: blocked,
    setItem: blocked,
    removeItem: blocked,
  }
}

/** Records every write to document.cookie, which reads as the given text. */
function fakeCookies(hostname, cookies) {
  const written = []
  globalThis.window.location = { hostname }
  Object.defineProperty(globalThis.document, 'cookie', {
    get: () => cookies,
    set: (cookie) => {
      written.push(cookie)
    },
  })
  return written
}

test.afterEach(() => {
  delete globalThis.window
  delete globalThis.document
})

test.describe('stored consent', () => {
  test('is empty before the visitor chooses', () => {
    fakeBrowser()
    const { getStoredConsent } = loadFreshAnalytics()

    const consent = getStoredConsent()

    expect(consent).toBeNull()
  })

  test('remembers the choice of the visitor', () => {
    const { stored } = fakeBrowser()
    const { getStoredConsent, storeConsent } = loadFreshAnalytics()

    storeConsent('granted')

    expect(getStoredConsent()).toBe('granted')
    expect(Object.fromEntries(stored)).toEqual({
      'nmi35-cloudflare-consent': 'granted',
    })
  })

  test('forgets the choice when it is cleared', () => {
    const { stored } = fakeBrowser()
    const { clearConsent, getStoredConsent, storeConsent } =
      loadFreshAnalytics()
    storeConsent('denied')

    clearConsent()

    expect(getStoredConsent()).toBeNull()
    expect(stored.size).toBe(0)
  })

  test('names the two choices', () => {
    fakeBrowser()

    const { DENIED, GRANTED } = loadFreshAnalytics()

    expect(GRANTED).toBe('granted')
    expect(DENIED).toBe('denied')
  })

  test('reads no choice when storage is blocked', () => {
    fakeBrowserWithBlockedStorage()
    const { getStoredConsent } = loadFreshAnalytics()

    const consent = getStoredConsent()

    expect(consent).toBeNull()
  })

  test('ignores a choice it cannot store', () => {
    fakeBrowserWithBlockedStorage()
    const { storeConsent } = loadFreshAnalytics()

    const store = () => storeConsent('granted')

    expect(store).not.toThrow()
  })

  test('ignores a choice it cannot clear', () => {
    fakeBrowserWithBlockedStorage()
    const { clearConsent } = loadFreshAnalytics()

    const clear = () => clearConsent()

    expect(clear).not.toThrow()
  })
})

test.describe('loadAnalytics', () => {
  test('adds no script until it is called', () => {
    const { scripts } = fakeBrowser()

    loadFreshAnalytics()

    expect(scripts).toEqual([])
  })

  test('does nothing without a site token', () => {
    const { scripts } = fakeBrowser()
    const { loadAnalytics } = loadFreshAnalytics()

    loadAnalytics('')

    expect(scripts).toEqual([])
  })

  test('adds the Cloudflare script with the site token', () => {
    const { scripts } = fakeBrowser()
    const { loadAnalytics } = loadFreshAnalytics()

    loadAnalytics('test-token')

    expect(scripts).toEqual([
      {
        tagName: 'script',
        type: 'module',
        src: 'https://static.cloudflareinsights.com/beacon.min.js',
        dataset: { cfBeacon: '{"token":"test-token"}' },
      },
    ])
  })

  test('adds a single script when it is called twice', () => {
    const { scripts } = fakeBrowser()
    const { loadAnalytics } = loadFreshAnalytics()

    loadAnalytics('test-token')
    loadAnalytics('test-token')

    expect(scripts).toHaveLength(1)
  })
})

test.describe('removeGoogleAnalyticsLeftovers', () => {
  test('deletes the Google cookies on the host and its parent domain', () => {
    fakeBrowser()
    const written = fakeCookies(
      'www.nomasibex35.com',
      '_ga=GA1.1.1.1; other=kept; _ga_ABC123=GS1.1.1; _gallery=kept'
    )
    const { removeGoogleAnalyticsLeftovers } = loadFreshAnalytics()

    removeGoogleAnalyticsLeftovers()

    expect(written).toEqual([
      '_ga=; Max-Age=0; path=/',
      '_ga=; Max-Age=0; path=/; domain=www.nomasibex35.com',
      '_ga=; Max-Age=0; path=/; domain=nomasibex35.com',
      '_ga_ABC123=; Max-Age=0; path=/',
      '_ga_ABC123=; Max-Age=0; path=/; domain=www.nomasibex35.com',
      '_ga_ABC123=; Max-Age=0; path=/; domain=nomasibex35.com',
    ])
  })

  test('deletes the choice about Google and keeps the one about Cloudflare', () => {
    const { stored } = fakeBrowser()
    fakeCookies('nomasibex35.com', '')
    stored.set('nmi35-consent', 'granted')
    stored.set('nmi35-cloudflare-consent', 'denied')
    const { removeGoogleAnalyticsLeftovers } = loadFreshAnalytics()

    removeGoogleAnalyticsLeftovers()

    expect(Object.fromEntries(stored)).toEqual({
      'nmi35-cloudflare-consent': 'denied',
    })
  })

  test('still deletes the cookies when storage is blocked', () => {
    fakeBrowserWithBlockedStorage()
    const written = fakeCookies('nomasibex35.com', '_ga=GA1.1.1.1')
    const { removeGoogleAnalyticsLeftovers } = loadFreshAnalytics()

    removeGoogleAnalyticsLeftovers()

    expect(written).toEqual([
      '_ga=; Max-Age=0; path=/',
      '_ga=; Max-Age=0; path=/; domain=nomasibex35.com',
    ])
  })
})
