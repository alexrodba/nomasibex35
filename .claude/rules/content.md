---
paths:
  - "src/data/**"
  - "src/i18n/**"
  - "scripts/**"
---

# Content rules

The site is only useful if visitors can trust each listing. When a fact looks wrong, report it with a suggestion instead of correcting it from memory.

## Companies (`src/data/companies/*.yaml`)

- `lastVerified` is the day someone checked the company's website, owner and signup link. Never change it for any other reason, not even to get a build through.
- A production build fails when a company was verified more than 365 days ago, when its `owner` matches a company in `ibex35.yaml`, or when its `sector` or `cta.referral` does not exist. Fix the content, never the check.
- A company that belongs to an IBEX 35 company cannot be listed.
- `description` and `warning` exist in `es` and `ca`, and say the same in both.
- `imageCredit` and `imageSource` record where a photo comes from. Only licences that need no visible attribution are accepted: CC0, public domain and the Unsplash licence.

## Affiliate links (`src/data/referrals.yaml`)

- Only an entry with `status: approved` and a `url` is shown as an affiliate link. Everything else uses the company's own `cta.url`.
- Personal "invite a friend" codes are never published.
- Never edit an affiliate URL. Never open one from a script or a test: networks count the click.

## Texts

- Spanish is the default language and has no URL prefix. Catalan lives under `/ca/`, with its own slugs.
- Interface texts live in `src/i18n/es.js` and `src/i18n/ca.js`, with the same keys in both.
- A page in `src/data/pages/` with `hidden: true` is not built. Its slug and its text are kept so that it can be published again.
