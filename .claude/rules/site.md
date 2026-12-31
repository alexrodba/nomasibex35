---
paths:
  - "src/components/**"
  - "src/templates/**"
  - "src/pages/**"
  - "src/lib/**"
  - "src/assets/scss/**"
  - "src/fragments.js"
  - "gatsby-*.js"
  - "static/**"
---

# Site rules

## Pages and links

- `gatsby-node.js` creates every page in both languages and passes `alternates`, the path of the page in each language. Build internal paths with `localizePath`, never by hand.
- The 2020 URLs in `LEGACY_PATHS` must keep working: other sites link to them.
- Links to listed companies go through `withUtm`, except approved affiliate links, which are left untouched.
- A link that opens a new tab has `rel="noopener"`.

## Privacy

- `src/lib/analytics.js` is the only code that loads Google Analytics, and only after consent. The site sets no cookies of its own. The choice is stored in `localStorage`.
- Fonts are self-hosted. Do not add any other third-party script, font, embed or image host.
- `static/sw.js` removes the service worker of the 2020 site from returning visitors' browsers. Do not delete it.

## HTML and accessibility

- Semantic elements, one `h1` per page, headings in order.
- Everything works with the keyboard and focus is always visible. Use `<button>` for actions and `<a>` for navigation.
- Decorative images have `alt=""`; images that carry meaning have a description.
- Each language's text sits inside an element with the right `lang`.

## Styles

- Colours, sizes and durations come from `src/assets/scss/libs/_vars.scss`. The design is based on the Forty template and is not up for redesign.
- New transitions and animations that move things respect `prefers-reduced-motion`.

## Template credit

- The Forty template is licensed CC BY 3.0. Keep its credit in the footer, the `credits` meta tag, the CSS header, `static/humans.txt` and `isBasedOn` in the structured data.
