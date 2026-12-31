---
paths:
  - "tests/**"
  - "playwright*.config.mjs"
---

# Test rules

Tests are documentation. Prefer readable over clever.

- Playwright runs everything. `tests/unit/` imports the source directly, with no build and no browser. `tests/e2e/` visits the built site in `public/`, on a desktop and a mobile screen.
- `mise run e2e` builds the site with a made-up analytics token first. Without a token the consent banner never appears.
- Import `test` and `expect` from `tests/e2e/fixtures.js` in browser tests.
- No test reaches the internet, and none clicks a link to a listed company.
- Write each test as three blocks separated by a blank line: Arrange, Act, Assert.
- Describe the behaviour in the present tense. Never start a description with "should".
- Compare against hardcoded expected values. No random values.
- Never depend on today's date. Pass the date in or fix the clock, so that tests do not start failing as time passes.
- No shared state: each test passes alone and in any order.
- Repetition is allowed. Extract a helper only when it clearly improves readability.
- Fix a flaky test at once or delete it. Never skip or retry it.
- New behaviour comes with a test, and a bug fix comes with a test that fails without the fix.
