---
paths:
  - ".github/**"
  - "package.json"
  - ".nvmrc"
  - "mise.toml"
---

# Workflow rules

- `deploy.yml` publishes `public/` on every push to `master`. Do not change what it builds or uploads without the owner's approval, and never trigger a workflow by hand.
- Actions are pinned to a full commit, with the version in a comment. Dependabot updates both.
- Workflows call `package.json` scripts, never mise. A mise task wraps the same script.
- Every workflow reads the Node version from `.nvmrc`. It is an exact version: bump it there and nowhere else.
- `ci.yml` runs on pull requests, never publishes and needs no secrets. Its analytics token is made up, in the `build:e2e` script.
- `content-reminders.yml` calls `scripts/stale-companies.js` directly and counts its lines that start with `- `. Keep that output format.
- `link-check.yml` reads the HTML in `public/`. Comments inside its `args` block would cut the command short.
