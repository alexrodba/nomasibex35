import { expect, test } from '@playwright/test'
import { addPolicy } from '../../gatsby/content-security-policy'

test.describe('addPolicy', () => {
  test('allows only the inline scripts of the page', () => {
    const html =
      '<head><meta charSet="utf-8"/><script>alert(1)</script><script src="/app.js"></script><script type="application/ld+json">{}</script></head>'

    const protectedHtml = addPolicy(html, { usesAnalytics: false })

    expect(protectedHtml).toContain(
      "script-src 'self' 'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI=';"
    )
    expect(protectedHtml).not.toContain('google')
  })

  test('comes right after the charset, before any script', () => {
    const html = '<head><meta charSet="utf-8"/><script>alert(1)</script></head>'

    const protectedHtml = addPolicy(html, { usesAnalytics: false })

    expect(protectedHtml).toMatch(
      /^<head><meta charSet="utf-8"\/><meta http-equiv="Content-Security-Policy"/
    )
  })

  test('allows Google Analytics only when the site uses it', () => {
    const html = '<head><meta charSet="utf-8"/></head>'

    const protectedHtml = addPolicy(html, { usesAnalytics: true })

    expect(protectedHtml).toContain(
      "script-src 'self' https://*.googletagmanager.com;"
    )
    expect(protectedHtml).toContain(
      "connect-src 'self' https://*.google-analytics.com https://*.google.com https://*.googletagmanager.com;"
    )
  })

  test('replaces the policy of an earlier build', () => {
    const html = '<head><meta charSet="utf-8"/><script>alert(1)</script></head>'
    const earlierHtml = addPolicy(html, { usesAnalytics: true })

    const protectedHtml = addPolicy(earlierHtml, { usesAnalytics: false })

    expect(protectedHtml).toBe(addPolicy(html, { usesAnalytics: false }))
  })

  test('refuses a page without a charset', () => {
    const html = '<head></head>'

    const addPolicyToHtml = () => addPolicy(html, { usesAnalytics: false })

    expect(addPolicyToHtml).toThrow('no charset tag')
  })
})
