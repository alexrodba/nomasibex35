---
paths:
  - "src/components/**"
  - "src/templates/**"
  - "src/pages/**"
  - "src/lib/**"
  - "src/assets/scss/**"
  - "src/fragments.js"
  - "gatsby-*.js"
  - "gatsby/**"
  - "static/**"
---

# Site rules

## Pages and links

- `gatsby-node.js` creates every page in both languages and passes `alternates`, the path of the page in each language. Build internal paths with `localizePath`, never by hand.
- The 2020 URLs in `LEGACY_PATHS` must keep working: other sites link to them. `gatsby-config.js` keeps them out of the sitemap.
- Links to listed companies go through `withUtm`, except approved affiliate links, which are left untouched.
- A link that opens a new tab has `rel="noopener"`.

## Privacy

- `src/lib/analytics.js` is the only code that loads Cloudflare Web Analytics, and only after consent. The site sets no cookies. The choice is stored in `localStorage`. Cloudflare has no custom events, so clicks are not measured.
- The same file deletes the cookies and the choice that Google Analytics left in returning visitors' browsers. Do not delete that code.
- Fonts are self-hosted. Do not add any other third-party script, font, embed or image host.
- The build adds a content security policy to every page (`gatsby/content-security-policy.js`). A new outside host, or an inline script added in the browser, is blocked until it is listed there. The development site has no policy.
- `static/sw.js` removes the service worker of the 2020 site from returning visitors' browsers. Do not delete it.

## HTML and accessibility

- Semantic elements, one `h1` per page, headings in order.
- Everything works with the keyboard and focus is always visible. Use `<button>` for actions and `<a>` for navigation.
- Decorative images have `alt=""`; images that carry meaning have a description.
- Each language's text sits inside an element with the right `lang`.
- While the menu is open, the page behind it is `inert`. Closing it returns the focus to the menu button.

## Search engines and assistants

- Each page that search engines may index has one JSON-LD `@graph`, built in `src/lib/structured-data.js`. Add to that graph instead of adding a second script.
- `llms.txt` exists in both languages and is built from the published texts. Never write claims by hand in it.

## Styles

- Colours, sizes and durations come from `src/assets/scss/libs/_vars.scss`. White text goes on the `tint` colours, never on the paler `accent` ones. The design is based on the Forty template and is not up for redesign.
- `base/_accessibility.scss` loads last. It holds the focus outline, the skip link and the `prefers-reduced-motion` rules. New movement respects that setting too.

## Template credit

- The Forty template is licensed CC BY 3.0. Keep its credit in the footer, the `credits` meta tag, the CSS header, `static/humans.txt` and `isBasedOn` in the structured data.
