# The Cord Suit

Silver Jews fan archive (1997–). Content is markdown with YAML front matter in `songs/`, `discography/`, `articles/`, `gigs/`, `drawings/`, `tablature/`, `bibliography/`, `poems/`, `writing/`, `reviews/`, `news/`, plus JSON in `_data/`. The repo currently builds with Jekyll (`_layouts/`, `_includes/`, `_config.yml`).

## Goal

Replace Jekyll with a small Node static site generator, styled per `design/DESIGN.md` (layout A2, Archivo).

## Constraints

- Vanilla HTML/CSS/JS. No React, no Tailwind, no frameworks, no bundler.
- Functions, not classes. async/await, not callbacks.
- Native Node APIs first (`node:fs/promises`, `node:path`). Third-party only where needed, fewest dependencies: one markdown parser and one YAML/front-matter parser at most.
- Templates are plain JS template-literal functions.
- One CSS file. No gradients, animations or decorative effects.
- Generated pages need no client-side JS.
- Output to `_site/`. Site is served from GitHub Pages at `https://tomsugden.github.io/cordsuit`, so links need the `/cordsuit` base path. Keep Jekyll's current URLs (`/cordsuit/songs/random-rules.html` etc.) so old links still work.
- Do not edit content files except to fix data errors, and say which ones.

## Commands

- `node build.js` — build to `_site/`
- `npx serve _site` (or any static server) — preview
