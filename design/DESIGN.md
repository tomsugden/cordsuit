# The Cord Suit — design spec (layout A2, "Horizon")

Reference mockups are in `mockups/`. They are design-canvas files (`.dc.html`): read them for structure, spacing and copy, but do not copy their runtime (`support.js`, `<x-dc>`, `{{holes}}`, `DCLogic`). Rebuild each as plain HTML templates.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--paper` | `#ece6d6` | Page background |
| `--sky` | `#cdd6d6` | Hero band above the horizon |
| `--ink` | `#24221e` | Text, horizon line, 2px section rules |
| `--muted` | `#4a463e` | Metadata, mono labels |
| `--rule` | `#bdb5a2` | 1px row dividers |
| `--accent` | `#3b5670` | Section labels |
| `--link` | `#8a4b2a` | Hover, "All x →" links, current nav item |
| `--tab-bg` | `#e3dcc9` | Tab `<pre>` blocks |
| `--placeholder` | `#8f8775` | Dashed borders |

No gradients, shadows, rounded corners or animation.

## Type

- Display and body: **Archivo** (Google Fonts). Headings 700, letter-spacing `-0.02em`. Body 400, headings in lists 500.
- Labels, metadata, nav, chords, tab: **IBM Plex Mono** 400/500.
- Section label: Plex Mono 500, 12px, uppercase, letter-spacing `0.12em`, `--accent`.
- Sizes: home masthead 112px / line-height 0.9; page titles 88–104px; song headings in tab page 34px; list titles 16–18px; body 16–20px.
- Load: `https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700&family=IBM+Plex+Mono:wght@400;500&display=swap`

## Layout

- Container: `max-width: 1120px; margin: 0 auto; padding: 0 32px`.
- **Horizon**: every page opens with a full-width `--sky` band, then a 2px `--ink` line, then a metadata row on paper. Titles sit at the bottom of the band. Images (cover, drawing) sit on the line with `margin-bottom: -2px`.
- Two-column sections: `display: flex; flex-wrap: wrap; gap: 64px`, main `flex: 3 1 460px`, aside `flex: 2 1 300px`. Stacks on narrow screens without media queries.
- Lists: 2px `--ink` top rule, 1px `--rule` between rows, ~11px vertical padding.
- Header: mono site name left, mono nav right (Songs, Records, Articles, Gigs, Drawings, Tablature, Books). Current section: `--link` + underline + `aria-current="page"`.
- Footer: mono 12px, `--muted`.
- Collapsibles use native `<details>/<summary>`. No JS needed for any page.
- Drawings and scans on white: `mix-blend-mode: multiply` so the paper shows through.

## Page templates

Mockups link to each other as `A2-<name>.dc.html`; the file here is `<name>.dc.html`.

| Template | Mockup | Content |
|---|---|---|
| home | `home.dc.html` | Masthead, intro + counts, records strip (6 covers), press list, one gig setlist, featured drawing, contributors |
| records index | `records.dc.html` | Albums grid (`auto-fill, minmax(300px, 1fr)`, cover, year, label, formats); singles and EPs as rows with 64px thumb (dashed box when no image); compilation appearances table |
| record | `record.dc.html` | Cover on horizon, title, year / cat. nos / formats, tracklist (link if song page exists, greyed if not), credits `<dl>`, press release + reviews as `<details>`, related articles, prev/next record |
| songs index | `songs.dc.html` | Grouped by album in release order: block per album (56px cover, title, year, numbered tracklist). Tracks without a song page in grey `#6b665b`, no link. Final block "Singles, demos and live" for songs on no album. Link to an A–Z view (same rows, one list) |
| song | `song.dc.html` | Title, breadcrumb (album / track n), lyrics, appears-on, chords excerpt, mentioned-in articles, cover versions, played-live grid, back to record / next track |
| articles index | `articles.dc.html` | A–Z by title ignoring leading The/A/An. Letter jump bar (32px squares) linking to `#l-X` headings. Each row: title (+ subtitle), source, author, date as a wrapping flex row. "Unknown" shows as an em dash; missing date is blank |
| article | `article.dc.html` | Title in hero, subtitle below the line at 24px. Body 680px measure, Archivo 18px / 1.65. Interview turns (`Berman:` etc.) get the speaker in a 72px mono gutter: interviewer `--accent`, Berman `--link`. Aside: author / source (linked) / date / word count `<dl>`, records mentioned (40px covers), songs mentioned. Prev/next article A–Z. Reading time = words / 220 |
| gigs index | `gigs.dc.html` | One section per tour leg (heading 28px), rows: date (`10 Mar`), venue, city, "n songs" or grey "No setlist". Aside: `gigs/tours.md` dates as a compact list |
| drawings index | `drawings.dc.html` | Featured drawing on horizon, A–Z grid `repeat(auto-fill, minmax(220px, 1fr))`, square cells, `object-fit: contain` |
| tablature | `tabs.dc.html` | One page per album. Album switcher, song TOC, chord diagrams (inline SVG), per song: progression `<dl>`, `<pre>` tab blocks (`overflow-x: auto`), chords-over-lyrics |
| books index | `books.dc.html` | Two books with 180px covers, description and ISBN; prose list (title, subtitle, where published); poems list. Combines `bibliography/`, `writing/`, `poems/` |

Not mocked up; build from the templates above:
- Gig page: song-page layout. Hero = venue, meta = city / date / n songs; numbered setlist linked to song pages, encore after a 2px rule; source link; prev/next gig.
- Poem and prose pages: article template without the aside; poems keep line breaks (`white-space: pre-line`).
- Book page (Actual Air contents): record template, contents in place of tracklist.
- News and reviews: article template.

## Data the build has to derive

- Song → album and track number: from discography tracklists (songs have no album in front matter).
- Song → gigs: match gig `setlist` entries to song titles. Needs an alias map ("Smith and Jones" → "Smith & Jones Forever").
- Song → articles and record → articles: case-insensitive search of article bodies for the title. Skip short or common titles (People, Tennessee, Dallas, New Orleans) or match them only in quotes/italics, otherwise they over-match.
- Song → tab section: `##` headings in `tablature/<album>-guitar-chords.md`.
- Cover versions: new optional `covers:` front-matter list on songs (`artist`, `release`, `kind`, `year`, `url`). Random Rules: Dean & Britta (L'avventura, 2003), First Aid Kit (single, 2019), Kevin Morby & William Tyler (live, 2019).
- Tab source quirks: some lines are run together (e.g. `CChorus:`); split before rendering.
- Gig tour legs: group by date range (Mar–mid Apr 2006 North America, late Apr UK, Jun Europe, Jul onwards "Later in 2006").
- Songs index grouping: tracklists in `discography/<album>.md` (a markdown link = song page exists; plain text = no page).

## Data fixes to make at build time (or in the source)

- Article authors `Unknwon` and `Unknown` → treat as missing.
- `cool-beans-interview.md` date "Septempber" → September. `provincializm.md` source "Provincilizm" → Provincializm.
- Gig locations "Bercelona" → Barcelona, "Ubertide" → Umbertide; encore "Somtimes a Pony…" → Sometimes.
- `gigs/2006-04-15-high-noon-saloon-madison.md` and `gigs/template.md` have no data: skip.
- `bibliography/` has four files with no front matter (`clip-on-tie`, `confederate-states`, `nervous-ashers`, `the-summer-before`) that duplicate `writing/` and `poems/`: skip.
- Article and gig dates are free text ("Fall of 1996", "October 96", 1996). Parse what you can for sorting; display as written.
- Discography table lists The Arizona Record under Albums; the design shows it as an EP.
