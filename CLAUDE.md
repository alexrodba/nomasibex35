# No Más IBEX 35

The live site https://nomasibex35.com: a non-profit, open-source list of alternatives to the companies in the IBEX 35 index, sector by sector, in Spanish and Catalan. Gatsby 5, React 19, plain JavaScript, Sass and YAML content. No backend. GitHub Pages serves the build.

## What must never break

- **Merging publishes.** Every push to `master` builds the site and puts it live at once. Work on a branch and open a pull request. Only the owner merges.
- **No analytics before consent.** Nothing from Cloudflare Web Analytics loads and no measurement is sent until the visitor accepts the banner, nor if they decline. The cookies page promises it.
- **Honest listings.** Published facts, dates and image credits change only after someone has checked them. Full rules: `.claude/rules/content.md`.
- **Marked affiliate links.** An approved affiliate link always carries its visible label and `rel="sponsored nofollow noopener"`, and its URL is never edited.
- **Two languages, always.** Every page and every text exists in Spanish and in Catalan.
- **Nobody's personal details.** Do not add names, emails or accounts of the people behind the project to code, metadata, structured data or commits.

## Layout

- `src/data/`: the content. `companies/*.yaml` has one file per company, `sectors.yaml`, `ibex35.yaml` and `referrals.yaml` the rest, and `pages/*.md` the text pages in each language.
- `src/i18n/`: interface texts in `es.js` and `ca.js`, plus the path helpers. `gatsby-node.js` loads them too, so imports there need the file extension.
- `src/templates/`: one file per kind of page. `src/pages/404.js` is the only page Gatsby finds by itself.
- `src/components/` and `src/lib/`: shared components, and the analytics, UTM, referral and structured data code.
- `src/assets/scss/`: the styles, based on the Forty template.
- `gatsby-node.js`: creates every page in both languages, and `llms.txt`. `gatsby/` holds the content checks that stop the build, the text of `llms.txt` and the content security policy.
- `static/`: files published exactly as they are.
- `scripts/`: maintenance tools run by hand or by a workflow.
- `tests/unit/` and `tests/e2e/`: Playwright tests of the source and of the built site.

Rules for the content, the site, the tests and the workflows live in `.claude/rules/` and load only for those paths.

## Entry points

- Install tools with `mise install`. Node is pinned in `.nvmrc` and lefthook in `mise.toml`; never install them another way.
- A new clone or worktree needs `mise trust` once.
- First-time setup: `mise run setup`. Safe to rerun.
- Development site: `mise run dev`, on http://localhost:8000. Built site: `mise run build`, then `mise run serve`, on http://localhost:9000.
- Lint: `mise run lint`; with fixes: `mise run lint:fix`. ESLint also formats. There is no Prettier.
- Unit tests: `mise run test`. Browser tests: `mise run e2e`, which builds the site first. Everything CI runs: `mise run ci`, before opening a pull request.
- In development, run things through `mise run <task>`. Tools without a task run through `npm run` and are listed in the README.
- Do not run `npm run photo` or `npm run og` unless asked: they download or regenerate published images.
- Commits and pushes go through lefthook: pre-commit lints and fixes the staged JavaScript, pre-push runs the unit tests. Never pass `--no-verify`.
- lefthook does not install its hooks where Git's `core.hooksPath` is set, and `mise run setup` prints a warning. Never use its `--force` or `--reset-hooks-path`: they overwrite or disconnect personal hooks.

## Code conventions

- Keep code simple and small. No abstraction until the code needs it; no refactor without a concrete reason.
- Use long, descriptive names. No single-letter names except `i` for a loop index and `e` for an error or event.
- When a change makes code unused, remove that code in the same pull request. Report unrelated dead code instead of removing it.
- Comments explain why, never what. No comments about the history of a work session. Delete code instead of commenting it out.
- No TODO comments. If something needs doing, it becomes an issue.
- Think before adding a dependency: it needs a clear reason, active maintenance, a small footprint and a compatible licence.
- No typos in names, comments, texts or documentation.

## Git

- Commit messages and pull request titles: `<type>: <subject>`, in English, 72 characters at most. `type` is one of `fix`, `feat`, `deploy`, `chore`, `docs`, `test`.
- Branch names: `<type>-short-description`.
- Never force-push a shared branch.
- No AI attribution: no co-author trailer, no "generated with" footer.
