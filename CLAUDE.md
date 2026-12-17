# The Cord Suit

Silver Jews fan archive (1997–). Content is markdown with YAML front matter in `songs/`, `discography/`, `articles/`, `gigs/`, `drawings/`, `tablature/`, `bibliography/`, `poems/`, `writing/`, `reviews/`, `news/`.

The site is built by a small Node static site generator (`build.js`, `templates.js`, `content.js`), styled per `design/DESIGN.md` (layout A2, Archivo). It replaced Jekyll; the old Jekyll files and the raw wiki exports in `_data/` are in git history only. On push to gh-pages, `.github/workflows/pages.yml` checks the content, builds and deploys to GitHub Pages.

## Constraints

- Vanilla HTML/CSS/JS. No React, no Tailwind, no frameworks, no bundler.
- Functions, not classes. async/await, not callbacks.
- Native Node APIs first (`node:fs/promises`, `node:path`). Third-party only where needed, fewest dependencies: one markdown parser and one YAML/front-matter parser at most.
- Templates are plain JS template-literal functions.
- One CSS file. No gradients, animations or decorative effects.
- Generated pages need no client-side JS.
- Output to `_site/`. Site is served from GitHub Pages at `https://tomsugden.github.io/cordsuit`, so links need the `/cordsuit` base path. Keep the old Jekyll URLs (`/cordsuit/songs/random-rules.html` etc.) so old links still work.
- Do not edit content files except to fix data errors, and say which ones.

## Commands

- `node scripts/check.js` — validate content front matter and cross-references
- `node build.js` — build to `_site/` (fails on broken internal links)
- `BASE= node build.js` — build with root-relative links for local preview
- `npx serve _site` (or any static server) — preview
