const { createHash } = require('crypto')
const fs = require('fs')
const path = require('path')

const POLICY_TAG = /<meta http-equiv="Content-Security-Policy"[^>]*>/g
const CHARSET_TAG = /<meta charset="utf-8"\s*\/?>/i
const SCRIPT = /<script([^>]*)>([\s\S]*?)<\/script>/g

// The addresses Cloudflare documents for Web Analytics.
const ANALYTICS_SCRIPT = 'https://static.cloudflareinsights.com/beacon.min.js'
const ANALYTICS_COLLECTOR = 'https://cloudflareinsights.com'

function hashInlineScripts(html) {
  const hashes = Array.from(html.matchAll(SCRIPT))
    .filter(
      ([, attributes, code]) =>
        code && !/\ssrc=|application\/ld\+json/.test(attributes)
    )
    .map(([, , code]) => createHash('sha256').update(code).digest('base64'))
  return [...new Set(hashes)].map((hash) => `'sha256-${hash}'`)
}

function buildPolicy(html, usesAnalytics) {
  const analytics = (address) => (usesAnalytics ? [address] : [])
  const directives = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      ...hashInlineScripts(html),
      ...analytics(ANALYTICS_SCRIPT),
    ],
    // Gatsby and its images write inline styles into the HTML.
    'style-src': ["'self'", "'unsafe-inline'"],
    'img-src': ["'self'", 'data:'],
    'font-src': ["'self'", 'data:'],
    'connect-src': ["'self'", ...analytics(ANALYTICS_COLLECTOR)],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
  }
  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(' ')}`)
    .join('; ')
}

/** Returns the HTML with its policy as early as possible: it only covers what follows it. */
function addPolicy(html, { usesAnalytics }) {
  // Gatsby keeps unchanged pages between builds, so the old policy may be there.
  const cleanHtml = html.replace(POLICY_TAG, '')
  if (!CHARSET_TAG.test(cleanHtml)) {
    throw new Error('The page has no charset tag to put the policy after')
  }
  const policy = buildPolicy(cleanHtml, usesAnalytics)
  return cleanHtml.replace(
    CHARSET_TAG,
    (charsetTag) =>
      `${charsetTag}<meta http-equiv="Content-Security-Policy" content="${policy}"/>`
  )
}

function addPolicyToPages(directory, options) {
  const entries = fs.readdirSync(directory, {
    recursive: true,
    withFileTypes: true,
  })
  for (const entry of entries) {
    // Gatsby also writes a folder called 404.html and fragments of pages.
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue
    const filePath = path.join(entry.parentPath, entry.name)
    const html = fs.readFileSync(filePath, 'utf8')
    if (!html.startsWith('<!DOCTYPE html>')) continue
    fs.writeFileSync(filePath, addPolicy(html, options))
  }
}

module.exports = { addPolicy, addPolicyToPages }
