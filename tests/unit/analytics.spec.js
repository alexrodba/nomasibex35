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
    createElement: (tagName) => ({ tagName }),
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

function listCommands() {
  return (globalThis.window.dataLayer || []).map((command) =>
    Array.from(command)
  )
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
    expect(Object.fromEntries(stored)).toEqual({ 'nmi35-consent': 'granted' })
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
    expect(listCommands()).toEqual([])
  })

  test('does nothing without a measurement ID', () => {
    const { scripts } = fakeBrowser()
    const { loadAnalytics } = loadFreshAnalytics()

    loadAnalytics('')

    expect(scripts).toEqual([])
    expect(listCommands()).toEqual([])
  })

  test('adds the Google script for the measurement ID', () => {
    const { scripts } = fakeBrowser()
    const { loadAnalytics } = loadFreshAnalytics()

    loadAnalytics('G-TEST000000')

    expect(scripts).toEqual([
      {
        tagName: 'script',
        async: true,
        src: 'https://www.googletagmanager.com/gtag/js?id=G-TEST000000',
      },
    ])
  })

  test('adds a single script when it is called twice', () => {
    const { scripts } = fakeBrowser()
    const { loadAnalytics } = loadFreshAnalytics()

    loadAnalytics('G-TEST000000')
    loadAnalytics('G-TEST000000')

    expect(scripts).toHaveLength(1)
    expect(listCommands()).toHaveLength(3)
  })

  test('denies advertising storage and grants analytics storage', () => {
    fakeBrowser()
    const { loadAnalytics } = loadFreshAnalytics()

    loadAnalytics('G-TEST000000')

    expect(listCommands()[0]).toEqual([
      'consent',
      'default',
      {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'granted',
      },
    ])
  })

  test('configures the measurement ID with anonymous IP addresses', () => {
    fakeBrowser()
    const { loadAnalytics } = loadFreshAnalytics()

    loadAnalytics('G-TEST000000')

    expect(listCommands()[2]).toEqual([
      'config',
      'G-TEST000000',
      { anonymize_ip: true },
    ])
  })
})

test.describe('trackEvent', () => {
  test('sends nothing before analytics is loaded', () => {
    fakeBrowser()
    const { trackEvent } = loadFreshAnalytics()

    trackEvent('outbound_click', { sector: 'bicicletas' })

    expect(listCommands()).toEqual([])
  })

  test('sends the event once analytics is loaded', () => {
    fakeBrowser()
    const { loadAnalytics, trackEvent } = loadFreshAnalytics()
    loadAnalytics('G-TEST000000')

    trackEvent('outbound_click', { sector: 'bicicletas' })

    expect(listCommands()[3]).toEqual([
      'event',
      'outbound_click',
      { sector: 'bicicletas' },
    ])
  })
})
