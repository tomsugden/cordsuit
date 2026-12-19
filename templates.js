// Page templates: plain functions returning HTML strings.

export const BASE = process.env.BASE ?? '/cordsuit';
export const url = p => BASE + p;
const ISSUES = 'https://github.com/tomsugden/cordsuit/issues';

const NAV = [
  ['songs', 'Songs', '/songs/'],
  ['discography', 'Records', '/discography/'],
  ['articles', 'Articles', '/articles/'],
  ['gigs', 'Gigs', '/gigs/'],
  ['drawings', 'Drawings', '/drawings/'],
  ['tablature', 'Tablature', '/tablature/'],
  ['bibliography', 'Books', '/bibliography/'],
];

export function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// "2006-03-10" -> "10 March 2006"; short: "10 Mar"
export function fmtDate(iso, short = false) {
  const [y, m, d] = iso.split('-').map(Number);
  return short ? `${d} ${MONTHS[m - 1].slice(0, 3)}` : `${d} ${MONTHS[m - 1]} ${y}`;
}

const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

// ------------------------------------------------------------------ layout

const EDIT = 'https://github.com/tomsugden/cordsuit/edit/gh-pages/';
// The markdown file a page is built from, for its "Edit this page" link.
const srcOf = d => `${d.dir}/${d.slug}.md`;

export function layout({ title, section, body, footer, source }) {
  const nav = NAV.map(([key, label, href]) =>
    `<a href="${url(href)}"${key === section ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title === 'The Cord Suit' ? title : `${title} — The Cord Suit`)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;700&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
<link rel="icon" href="${url('/icons/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${url('/icons/favicon-32.png')}" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="${url('/icons/apple-touch-icon.png')}">
<link rel="stylesheet" href="${url('/styles.css')}">
</head>
<body>
<header class="wrap site-header">
<a class="site-name" href="${url('/')}">The Cord Suit</a>
<nav aria-label="Sections">${nav}</nav>
</header>
<main>
${body}
</main>
<footer class="wrap site-footer">
${footer ?? `<p>The Cord Suit, a Silver Jews archive since 1997. <a href="${url('/#credits')}">Credits and contributors</a> · <a href="${url('/contributing.html')}">How to contribute</a></p>`}
${source ? `<p class="edit"><a href="${EDIT}${esc(source)}">Edit this page</a> on GitHub</p>` : ''}
</footer>
</body>
</html>
`;
}

export function redirectPage(to) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved</title>
<meta http-equiv="refresh" content="0; url=${url(to)}">
<link rel="canonical" href="${url(to)}">
</head>
<body><p>This page has moved to <a href="${url(to)}">${url(to)}</a>.</p></body>
</html>
`;
}

// Sky band + 2px line. `image` sits on the line.
export function hero({ crumb, title, image, imageClass = '', cls = '' }) {
  const long = title.length > 28 && !cls.includes('home') ? ' long' : '';
  const heading = `${crumb ? `<p class="crumb">${crumb}</p>` : ''}<h1>${esc(title)}</h1>`;
  if (image) {
    return `<section class="hero with-image${long} ${cls}"><div class="wrap">
<img class="hero-image ${imageClass}" src="${image.src}" alt="${esc(image.alt)}">
<div>${heading}</div>
</div></section>`;
  }
  return `<section class="hero${long} ${cls}"><div class="wrap">${heading}</div></section>`;
}

export const meta = items => `<div class="wrap meta">${items.filter(Boolean).map(i => `<span>${i}</span>`).join('')}</div>`;
export const label = text => `<h2 class="label">${text}</h2>`;
export const more = (href, text) => `<a class="more" href="${href}">${text} →</a>`;

function pager(prev, next) {
  const side = (x, cls, dir) => x ? `<a class="${cls}" href="${x.href}">
${cls === 'next' ? '' : x.img ? `<img src="${x.img}" alt="">` : ''}
<span><span class="dir">${dir === 'prev' ? `← ${x.label}` : `${x.label} →`}</span><span class="name">${esc(x.title)}</span></span>
${cls === 'next' && x.img ? `<img src="${x.img}" alt="">` : ''}
</a>` : '<span></span>';
  return `<nav class="wrap pager" aria-label="Previous and next"><div>${side(prev, 'prev', 'prev')}${side(next, 'next', 'next')}</div></nav>`;
}

export const recordUrl = r => url(`/discography/${r.slug}.html`);
export const songUrl = s => url(`/songs/${s.slug}.html`);
export const coverUrl = r => r.cover ? url(`/discography/${r.cover}`) : null;
const catNo = r => r.catalogue?.[0]?.number ?? r.label;

function trackTitle(t, songs) {
  const s = t.song && songs.get(t.song);
  return s ? `<a class="t" href="${songUrl(s)}">${esc(t.title)}</a>` : `<span class="t untracked">${esc(t.title)}</span>`;
}

function miniRecord(r, sub) {
  return `<a class="mini-record" href="${recordUrl(r)}">
${r.cover ? `<img src="${coverUrl(r)}" alt="">` : '<span class="thumb empty">No image</span>'}
<span><span class="name">${esc(r.title)}</span><span class="small">${sub}</span></span>
</a>`;
}

const articleUrl = a => url(`/${a.dir}/${a.slug}.html`);
const linkList = items => `<div class="list">${items.join('')}</div>`;

// ------------------------------------------------------------------ home

export function homePage(site) {
  const { home, albums, articles, gigs, drawings } = site;
  const press = [...articles].filter(a => a.sort_date).sort((a, b) => b.sort_date.localeCompare(a.sort_date)).slice(0, 6);
  const gig = gigs.find(g => g.slug === home.featured_gig);
  const drawing = drawings.list.find(d => d.file === drawings.featured);
  const years = albums.map(a => a.year);

  const body = `${hero({ title: 'The Cord Suit', cls: 'home' })}
<div class="wrap meta" style="justify-content: space-between">
<p style="margin: 0; font-family: var(--sans); font-size: 22px; line-height: 1.4; max-width: 640px; color: var(--ink)">${esc(home.intro)}</p>
<p style="margin: 0; font-size: 12px; line-height: 1.7">${plural(site.songList.length, 'song')} · ${plural(articles.length, 'article')}<br>${plural(gigs.length, 'show')} · ${plural(drawings.list.length, 'drawing')}</p>
</div>

<section class="wrap section" style="padding-top: 96px">
${label(`Records, ${Math.min(...years)}–${Math.max(...years)}`)}
<div class="covers" style="border-top: 2px solid var(--ink); padding-top: 24px">
${albums.map(a => `<a href="${recordUrl(a)}"><img src="${coverUrl(a)}" alt="${esc(a.title)} cover"><span class="t">${esc(a.title)}</span><span class="small">${a.year} · ${esc(catNo(a))}</span></a>`).join('\n')}
</div>
</section>

<section class="wrap section cols" style="padding-top: 96px">
<div class="main">
${label('From the press')}
<div class="list">
${press.map(a => `<a class="row" href="${articleUrl(a)}" style="justify-content: space-between"><span class="t">${esc(a.title)}</span><span class="tag">${esc([a.source?.name, a.date].filter(Boolean).join(' · '))}</span></a>`).join('\n')}
</div>
${more(url('/articles/'), `All ${articles.length} articles`)}
</div>
<aside class="aside">
${gig ? `<div>
${label('On the road')}
<div style="border-top: 2px solid var(--ink); padding-top: 14px">
<p style="margin: 0; font-size: 30px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1"><a href="${url(`/gigs/${gig.slug}.html`)}">${esc(gig.venue)}</a></p>
<p class="small" style="margin: 6px 0 18px">${esc(gig.location)} · ${fmtDate(gig.date)}</p>
<ol style="margin: 0; padding-left: 22px; line-height: 1.7">${gig.setlist.map(t => `<li>${setlistItem(t, site)}</li>`).join('')}</ol>
${more(url('/gigs/'), `All ${gigs.length} shows`)}
</div></div>` : ''}
</aside>
</section>

${drawing ? `<section class="wrap section" style="padding-top: 112px; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 48px">
<a href="${url('/drawings/')}"><img src="${url(`/drawings/${drawing.file}`)}" alt="${esc(drawing.title)}, a drawing by David Berman" style="width: 220px; mix-blend-mode: multiply"></a>
<div style="flex: 1 1 320px; padding-bottom: 12px; border-bottom: 2px solid var(--ink)">
<p class="crumb" style="margin-bottom: 8px">From the drawings</p>
<p style="margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1">${esc(drawing.title)}</p>
<p class="muted" style="margin: 8px 0 0">David Berman. One of ${drawings.list.length} drawings in the archive; more in <a style="text-decoration: underline" href="${url('/bibliography/the-portable-february.html')}">The Portable February</a> (Drag City, 2009).</p>
</div>
</section>` : ''}`;

  const names = home.contributors;
  const footer = `<p id="credits">${home.html.replace(/<\/?p>/g, '').trim()} Started in 1997 by ${esc(home.founder)}. Thanks to ${esc(names.slice(0, -1).join(', '))} and ${esc(names.at(-1))}. <a href="${url('/contributing.html')}">How to contribute</a></p>`;
  return layout({ title: 'The Cord Suit', section: null, body, footer, source: 'index.md' });
}

// A setlist entry, linked if it is a song with a page.
export function setlistItem(title, site) {
  const s = site.songsByTitle.get(title);
  return s ? `<a href="${songUrl(s)}">${esc(title)}</a>` : esc(title);
}

// ------------------------------------------------------------------ records

const formats = r => r.formats.join(', ');
const typeLabel = r => r.type === 'EP' ? 'EP' : r.type === 'single' ? 'Single' : 'Album';

export function recordsPage(site, compilations, otherSingles) {
  const { records, albums } = site;
  const small = [...records.filter(r => r.type !== 'album'), ...otherSingles].sort((a, b) => a.year - b.year);
  const years = records.map(r => r.year);
  const body = `${hero({ crumb: 'Discography', title: 'Records' })}
${meta([plural(albums.length, 'album'), `${small.length} singles and EPs`, plural(compilations.length, 'compilation track'), `${Math.min(...years)}–${Math.max(...years)}`])}

<section class="wrap section first">
${label('Albums')}
<div class="albums">
${albums.map(a => `<a href="${recordUrl(a)}"><img src="${coverUrl(a)}" alt="${esc(a.title)} cover"><span><span class="t">${esc(a.title)}</span><br><span class="small">${a.year} · ${esc(a.label)} · ${esc(formats(a))}</span></span></a>`).join('\n')}
</div>
</section>

<section class="wrap section">
${label('Singles and EPs')}
<div class="list">
${small.map(r => {
    const inner = `${r.cover ? `<img class="thumb" src="${coverUrl(r)}" alt="">` : '<span class="thumb empty">No image</span>'}
<span class="t">${esc(r.title)}<br><span class="small">${typeLabel(r)}${r.note ? `, ${esc(r.note.replace(/^.*?, /, ''))}` : ''} · ${esc(r.label)} · ${esc(formats(r))}</span></span>
<span class="tag">${r.year}</span>`;
    return r.slug ? `<a class="row" style="align-items: center" href="${recordUrl(r)}">${inner}</a>` : `<div class="row" style="align-items: center">${inner}</div>`;
  }).join('\n')}
</div>
</section>

<section class="wrap section">
${label('Compilation appearances')}
<table class="plain">
<thead><tr><th>Song</th><th>Appears on</th><th>Label / magazine</th><th>Year</th></tr></thead>
<tbody>
${compilations.map(c => `<tr><td>${setlistItem(c.song, site)}</td><td>${esc(c.release)}</td><td>${esc(c.label)}</td><td class="mono">${c.year}</td></tr>`).join('\n')}
</tbody>
</table>
</section>`;
  return layout({ title: 'Records', section: 'discography', body });
}

export function recordPage(r, site) {
  // Prev/next among records of the same kind: albums with albums, singles and EPs together.
  const group = site.records.filter(x => (x.type === 'album') === (r.type === 'album'));
  const i = group.indexOf(r);
  const prev = group[i - 1];
  const next = group[i + 1];
  const tab = site.tabs.find(t => t.album === r.slug);
  const sections = r.sections;
  const press = sections.find(s => /press release/i.test(s.heading));
  const reviews = sections.find(s => /^reviews$/i.test(s.heading));
  const other = sections.filter(s => s !== press && s !== reviews);

  const body = `${hero({ crumb: `<a href="${url('/discography/')}">Records</a> / ${esc(r.order ?? typeLabel(r))}`, title: r.title,
    image: r.cover && { src: coverUrl(r), alt: `${r.title} cover` } })}
${meta([r.released ? fmtDate(r.released) : r.year, ...(r.catalogue ?? []).map(c => `${esc(c.label)} ${esc(c.number)}${c.region ? ` (${esc(c.region)})` : ''}`), esc(formats(r))])}

<section class="wrap section first cols">
<div class="main">
${label('Tracklisting')}
<ol class="list">
${r.tracks.map((t, n) => `<li class="row"><span class="n">${n + 1}</span>${trackTitle(t, site.songs)}<span class="tag">${t.song && site.songs.get(t.song)?.tab ? 'chords' : ''}</span></li>`).join('\n')}
</ol>
${tab ? more(url(`/tablature/${tab.slug}.html`), 'Guitar chords for the album') : ''}
${r.intro ? `<div class="note">${r.intro}</div>` : ''}
</div>
<aside class="aside">
${r.credits ? `<div>${label('Credits')}<dl class="facts">${Object.entries(r.credits).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>` : ''}
</aside>
</section>

${press || reviews || r.articles.length || other.length ? `<section class="wrap section cols">
<div class="main">
${press || reviews ? label('Press') : ''}
${press ? `<details open><summary><span class="t">Press release</span></summary><div class="prose">${press.html}</div></details>` : ''}
${(reviews?.subsections ?? []).map(s => `<details><summary><span class="t">${esc(s.heading)}</span>${s.by ? `<span class="by">${esc(s.by)}</span>` : ''}</summary><div class="prose">${s.html}</div></details>`).join('\n')}
${other.map(s => `<h2 class="label" style="margin-top: 48px">${esc(s.heading)}</h2><div class="prose">${s.html}</div>`).join('\n')}
</div>
<aside class="aside">
${r.articles.length ? `<div>${label('Articles about this record')}${linkList(r.articles.map(a => `<a href="${articleUrl(a)}">${esc(a.title)}</a>`))}</div>` : ''}
</aside>
</section>` : ''}

${pager(prev && { href: recordUrl(prev), img: coverUrl(prev), label: prev.year, title: prev.title },
    next && { href: recordUrl(next), img: coverUrl(next), label: next.year, title: next.title })}`;
  return layout({ title: r.title, section: 'discography', body, source: srcOf(r) });
}

// ------------------------------------------------------------------ songs

function songsHero(site, view) {
  return `${hero({ crumb: 'Lyrics', title: 'Songs' })}
${meta([`${site.songList.length} songs with lyrics`, plural(site.albums.length, 'album'), 'Words by David Berman'])}
<div class="wrap" style="padding-top: 56px">
<p class="small" style="margin: 0">${view === 'album' ? '<strong>By album</strong>' : `<a href="${url('/songs/')}">By album</a>`} · ${view === 'az' ? '<strong>A–Z</strong>' : `<a href="${url('/songs/a-z.html')}">A–Z</a>`} · Grey titles have no lyrics in the archive yet</p>
</div>`;
}

export function songsPage(site) {
  const blocks = site.albums.map(a => `<section class="album-block">
<header><a href="${recordUrl(a)}"><img src="${coverUrl(a)}" alt=""></a><div><h2><a href="${recordUrl(a)}">${esc(a.title)}</a></h2><span class="small">${a.year}</span></div></header>
<ol>${a.tracks.map((t, n) => `<li><span class="n">${String(n + 1).padStart(2, '0')}</span>${trackTitle(t, site.songs)}</li>`).join('')}</ol>
</section>`);
  const loose = site.songList.filter(s => !s.album);
  blocks.push(`<section class="album-block">
<header><div><h2>Singles, demos and live</h2><span class="small">Not on an album</span></div></header>
<ol>${loose.map(s => `<li><span class="n"></span><a class="t" href="${songUrl(s)}">${esc(s.title)}</a></li>`).join('')}</ol>
</section>`);
  const body = `${songsHero(site, 'album')}
<div class="wrap" style="padding-top: 24px">${blocks.join('\n')}</div>`;
  return layout({ title: 'Songs', section: 'songs', body });
}

export function songsAZPage(site) {
  const seen = new Set();
  const rows = [];
  for (const a of site.albums) for (const t of a.tracks) {
    if (!seen.has(t.title)) { seen.add(t.title); rows.push({ t, a }); }
  }
  for (const s of site.songList) if (!s.album) rows.push({ t: { title: s.title, song: s.slug }, a: s.appearsOn[0]?.record });
  rows.sort((x, y) => titleSort(x.t.title).localeCompare(titleSort(y.t.title)));
  const body = `${songsHero(site, 'az')}
<section class="wrap" style="padding-top: 24px">
<ol class="list">
${rows.map(({ t, a }) => `<li class="row">${trackTitle(t, site.songs)}<span class="tag">${a ? esc(a.title) : ''}</span></li>`).join('\n')}
</ol>
</section>`;
  return layout({ title: 'Songs A–Z', section: 'songs', body });
}

export function songPage(s, site) {
  const album = s.album;
  const crumb = `<a href="${url('/songs/')}">Songs</a>${album ? ` / <a href="${recordUrl(album.record)}">${esc(album.record.title)}</a> / Track ${album.n}` : ''}`;
  const nextTrack = album && album.record.tracks.slice(album.n).find(t => t.song && site.songs.get(t.song));
  const nextSong = nextTrack && site.songs.get(nextTrack.song);
  const nextN = nextTrack && album.record.tracks.indexOf(nextTrack) + 1;

  const body = `${hero({ crumb, title: s.title })}
${meta([album && `${esc(album.record.title)}, ${album.record.year}`, album && `Track ${album.n} of ${album.record.tracks.length}`,
    s.gigs.length && `${plural(s.gigs.length, 'show')} in the archive`, s.articles.length && plural(s.articles.length, 'article')])}

<section class="wrap section first cols">
<article class="main">
${label('Lyrics')}
<div class="prose lyrics">${s.html}</div>
<p class="note">Transcribed by fans. <a href="${ISSUES}">Suggest a correction</a></p>
</article>
<aside class="aside">
${s.appearsOn.length ? `<div>${label('Appears on')}<div class="list">${s.appearsOn.map(({ record: r, n }) =>
    miniRecord(r, `${r.year} · ${esc(catNo(r))} · track ${n}`)).join('')}</div></div>` : ''}
${s.tab ? `<div>${label('Chords')}<pre class="chord-excerpt">${esc(s.tab.excerpt)}</pre>
${more(url(`/tablature/${s.tab.page.slug}.html#${s.tab.id}`), `All ${esc(s.tab.page.albumTitle)} chords`)}</div>` : ''}
${s.articles.length ? `<div>${label('Mentioned in')}${linkList(s.articles.map(a => `<a href="${articleUrl(a)}">${esc(a.title)}</a>`))}</div>` : ''}
</aside>
</section>

${s.covers?.length ? `<section class="wrap section">
${label('Cover versions')}
<div class="list">
${s.covers.map(c => `<div class="row" style="flex-wrap: wrap; gap: 8px 32px; padding: 16px 0">
<span style="flex: 1 1 280px; font-size: 26px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1">${c.url ? `<a href="${esc(c.url)}">${esc(c.artist)}</a>` : esc(c.artist)}</span>
<span style="flex: 2 1 320px">${esc(c.release ?? '')}</span>
<span class="tag" style="width: 64px">${esc(c.kind)}</span>
<span class="tag" style="width: 40px; text-align: right">${esc(c.year)}</span>
</div>`).join('\n')}
</div>
<p class="note">Know another? <a href="${ISSUES}">Send it in</a></p>
</section>` : ''}

${s.gigs.length ? `<section class="wrap section">
${label('Played live')}
<div class="grid-list">
${s.gigs.map(g => `<a href="${url(`/gigs/${g.slug}.html`)}"><span class="when small" style="flex: none; width: 96px; padding-top: 3px">${fmtDate(g.date, true)} ${g.date.slice(0, 4)}</span><span><span style="font-weight: 500">${esc(g.venue)}</span>, ${esc(g.location)}</span></a>`).join('\n')}
</div>
</section>` : ''}

${album ? pager({ href: recordUrl(album.record), label: 'Back to the record', title: album.record.title },
    nextSong && { href: songUrl(nextSong), label: `Track ${nextN}`, title: nextSong.title })
    : pager({ href: url('/songs/'), label: 'All songs', title: 'Songs' }, null)}`;
  return layout({ title: s.title, section: 'songs', body, source: srcOf(s) });
}

// ------------------------------------------------------------------ articles

export const titleSort = t => t.toLowerCase().replace(/^(the|a|an) /, '').replace(/[^a-z0-9 ]/g, '');
const yearOf = a => a.sort_date?.slice(0, 4);

export function articlesPage(site) {
  const list = site.articlesAZ;
  const byLetter = new Map();
  for (const a of list) {
    const l = /[a-z]/.test(titleSort(a.title)[0]) ? titleSort(a.title)[0].toUpperCase() : '#';
    if (!byLetter.has(l)) byLetter.set(l, []);
    byLetter.get(l).push(a);
  }
  const years = list.map(yearOf).filter(Boolean).sort();
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l =>
    byLetter.has(l) ? `<a href="#l-${l}">${l}</a>` : `<span>${l}</span>`).join('');
  const dash = '—';
  const body = `${hero({ crumb: 'Press and interviews', title: 'Articles' })}
${meta([plural(list.length, 'article'), `${years[0]}–${years.at(-1)}`, 'A–Z by title'])}
<section class="wrap section first">
<nav class="letters" aria-label="Jump to letter">${letters}</nav>
<div class="article-row small" style="margin-top: 32px; padding-bottom: 8px"><span class="t" style="font-size: 12px; font-weight: 400">Title</span><span class="src">Source</span><span class="by">Author</span><span class="d">Date</span></div>
${[...byLetter].map(([l, as]) => `<h2 class="letter" id="l-${l}">${l}</h2>
<div class="list">
${as.map(a => `<a class="article-row" href="${articleUrl(a)}"><span class="t">${esc(a.title)}${a.subtitle ? ` <span class="sub">${esc(a.subtitle)}</span>` : ''}</span><span class="src small">${esc(a.source?.name ?? dash)}</span><span class="by small">${esc(a.author?.name ?? dash)}</span><span class="d small">${esc(a.date ?? '')}</span></a>`).join('\n')}
</div>`).join('\n')}
</section>`;
  return layout({ title: 'Articles', section: 'articles', body });
}

// Shared by articles, news, reviews, poems and prose.
// opts: crumb, section, prev, next, aside (bool), poem (bool)
export function articlePage(a, site, opts) {
  const minutes = Math.max(1, Math.round(a.words / 220));
  const src = a.source?.name && (a.source.url ? `<a href="${esc(a.source.url)}">${esc(a.source.name)}</a>` : esc(a.source.name));
  const records = (a.records ?? []).map(slug => site.records.find(r => r.slug === slug)).filter(Boolean);
  const songs = (a.songs ?? []).map(slug => site.songs.get(slug)).filter(Boolean);

  const aside = opts.aside ? `<aside class="aside">
<div>${label('About this article')}<dl class="facts">
${a.author ? `<div><dt>Author</dt><dd>${esc(a.author.name)}</dd></div>` : ''}
${src ? `<div><dt>Published in</dt><dd>${src}</dd></div>` : ''}
${a.date ? `<div><dt>Date</dt><dd>${esc(a.date)}</dd></div>` : ''}
<div><dt>Length</dt><dd>${a.words.toLocaleString('en-GB')} words</dd></div>
</dl></div>
${records.length ? `<div>${label('Records mentioned')}<div class="list">${records.map(r =>
    `<a class="row" style="align-items: center; gap: 16px" href="${recordUrl(r)}">${r.cover ? `<img src="${coverUrl(r)}" alt="" style="width: 40px; height: 40px; object-fit: cover">` : ''}<span>${esc(r.title)}</span></a>`).join('')}</div></div>` : ''}
${songs.length ? `<div>${label('Songs mentioned')}${linkList(songs.map(s => `<a href="${songUrl(s)}">${esc(s.title)}</a>`))}</div>` : ''}
</aside>` : '';

  const body = `${hero({ crumb: opts.crumb, title: a.title })}
${meta(opts.aside ? [a.author && esc(a.author.name), a.source?.name && esc(a.source.name), a.date && esc(a.date), `${minutes} min read`]
    : [a.author && esc(a.author.name), a.source?.name && src])}
${a.subtitle ? `<div class="wrap"><p class="subtitle">${esc(a.subtitle)}</p></div>` : ''}
<section class="wrap section first cols">
<article class="main"><div class="prose${opts.poem ? ' poem' : ''}">${a.html}</div></article>
${aside}
</section>
${pager(opts.prev && { href: articleUrl(opts.prev), label: 'Previous', title: opts.prev.title },
    opts.next && { href: articleUrl(opts.next), label: 'Next', title: opts.next.title })}`;
  return layout({ title: a.title, section: opts.section, body, source: srcOf(a) });
}

// ------------------------------------------------------------------ gigs

const gigUrl = g => url(`/gigs/${g.slug}.html`);
const setlistSize = g => (g.setlist?.length ?? 0) + (g.encore?.length ?? 0);

export function gigsPage(site) {
  const legs = [...new Set(site.gigs.map(g => g.tour))];
  const withSet = site.gigs.filter(setlistSize).length;
  const body = `${hero({ crumb: 'Live', title: 'Gigs' })}
${meta([plural(site.gigs.length, 'show'), plural(withSet, 'setlist'), `${site.gigs[0].date.slice(0, 4)}–${site.gigs.at(-1).date.slice(0, 4)}`])}
<section class="wrap section first cols">
<div class="main">
${legs.map((leg, i) => `<h2 style="margin: ${i ? '56px' : '0'} 0 12px; font-size: 28px; line-height: 1.1">${esc(leg)}</h2>
<div class="list">
${site.gigs.filter(g => g.tour === leg).map(g => `<a class="row" style="flex-wrap: wrap; gap: 4px 20px" href="${gigUrl(g)}"><span class="when">${fmtDate(g.date, true)}</span><span style="flex: 1 1 220px"><span style="font-weight: 500">${esc(g.venue)}</span>, ${esc(g.location)}</span>${g.videos?.length ? '<span class="tag">Recording</span>' : ''}<span class="tag${setlistSize(g) ? '' : ' grey'}">${setlistSize(g) ? plural(setlistSize(g), 'song') : 'No setlist'}</span></a>`).join('\n')}
</div>`).join('\n')}
</div>
</section>`;
  return layout({ title: 'Gigs', section: 'gigs', body });
}

// The first video is embedded unless its uploader has turned embedding off (embed: false).
function videos(g) {
  const [first] = g.videos;
  const embed = first.embed !== false
    ? `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${esc(first.id)}" title="${esc(`${first.title}, ${g.venue}`)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe>`
    : '';
  return `<h3 class="label" style="margin-top: 48px">Recordings</h3>
${embed}
<ol class="list">${g.videos.map((v, k) => `<li class="row"><span class="n">${k + 1}</span><span class="t"><a href="https://www.youtube.com/watch?v=${esc(v.id)}">${esc(v.title)}</a><span class="note" style="display: block; margin: 4px 0 0">${[v.by, v.length, v.note].filter(Boolean).map(esc).join(' · ')}</span></span></li>`).join('')}</ol>
<p class="note">On YouTube, uploaded by fans.</p>`;
}

export function gigPage(g, site) {
  const i = site.gigs.indexOf(g);
  const prev = site.gigs[i - 1];
  const next = site.gigs[i + 1];
  const n = setlistSize(g);
  const leg = site.gigs.filter(x => x.tour === g.tour);
  const items = (list, start) => list.map((t, k) => `<li class="row"><span class="n">${start + k + 1}</span><span class="t">${setlistItem(t, site)}</span></li>`).join('');
  const src = g.source && (g.source.url ? `<a href="${esc(g.source.url)}">${esc(g.source.name)}</a>` : esc(g.source.name));

  const body = `${hero({ crumb: `<a href="${url('/gigs/')}">Gigs</a> / ${esc(g.tour)}`, title: g.venue })}
${meta([esc(g.location), fmtDate(g.date), n ? plural(n, 'song') : 'No setlist'])}
<section class="wrap section first cols">
<div class="main">
${label('Setlist')}
${g.setlist?.length ? `<ol class="list">${items(g.setlist, 0)}</ol>` : '<p class="note" style="border-top: 2px solid var(--ink); padding-top: 14px; margin: 0">No setlist in the archive.</p>'}
${g.encore?.length ? `<h3 class="label" style="margin-top: 32px">Encore</h3><ol class="list">${items(g.encore, g.setlist?.length ?? 0)}</ol>` : ''}
${src ? `<p class="note">Source: ${src}</p>` : ''}
${g.videos?.length ? videos(g) : ''}
${g.body.trim() ? `<div class="prose" style="margin-top: 48px">${g.html}</div>` : ''}
</div>
<aside class="aside"><div>${label(esc(g.tour))}<div class="list">${leg.map(x =>
    `<a class="row" href="${gigUrl(x)}"${x === g ? ' aria-current="page" style="color: var(--link)"' : ''}><span class="when">${fmtDate(x.date, true)}</span><span>${esc(x.venue)}</span></a>`).join('')}</div></div></aside>
</section>
${pager(prev && { href: gigUrl(prev), label: fmtDate(prev.date), title: prev.venue },
    next && { href: gigUrl(next), label: fmtDate(next.date), title: next.venue })}`;
  return layout({ title: `${g.venue}, ${fmtDate(g.date)}`, section: 'gigs', body, source: srcOf(g) });
}

// ------------------------------------------------------------------ books

const bookUrl = b => url(`/bibliography/${b.slug}.html`);

export function booksPage(site) {
  const { books, writing, poems } = site;
  const body = `${hero({ crumb: 'Bibliography', title: 'Books and writing' })}
${meta([plural(books.length, 'book'), plural(writing.length, 'prose piece'), plural(poems.length, 'poem'), 'All by David Berman'])}
<section class="wrap section first">
${label('Books')}
<div style="border-top: 2px solid var(--ink)">
${books.map(b => `<div class="book">
<a href="${bookUrl(b)}"><img src="${url(`/bibliography/${b.cover}`)}" alt="${esc(b.title)} cover"></a>
<div><h3><a href="${bookUrl(b)}">${esc(b.title)}</a></h3>
<p class="small" style="margin: 0 0 12px">${esc(b.kind)} · ${esc(b.publisher)} · ${b.year}</p>
<p style="margin: 0 0 12px">${esc(b.description)}</p>
<p class="small" style="margin: 0">ISBN ${esc(b.isbn)}</p></div>
</div>`).join('\n')}
</div>
</section>
<section class="wrap section cols">
<div class="main">
${label('Prose')}
<div class="list">
${writing.map(w => `<a href="${articleUrl(w)}"><span style="font-size: 18px; font-weight: 500">${esc(w.title)}</span>${w.subtitle ? ` <span class="muted">${esc(w.subtitle)}</span>` : ''}${w.source ? `<br><span class="small">${esc(w.source.name)}</span>` : ''}</a>`).join('\n')}
</div>
</div>
<aside class="aside"><div>
${label('Poems')}
<div class="list">
${poems.map(p => `<a href="${articleUrl(p)}"><span style="font-size: 18px; font-weight: 500">${esc(p.title)}</span>${p.source ? `<br><span class="small">${esc(p.source.name)}</span>` : ''}</a>`).join('\n')}
</div>
</div></aside>
</section>`;
  return layout({ title: 'Books', section: 'bibliography', body });
}

export function bookPage(b, site) {
  const i = site.books.indexOf(b);
  const other = site.books[i + 1] ?? site.books[i - 1];
  const reviews = b.sections.find(s => /^reviews$/i.test(s.heading));
  const contents = b.sections.filter(s => s !== reviews);
  const body = `${hero({ crumb: `<a href="${url('/bibliography/')}">Books</a> / ${esc(b.kind)}`, title: b.title,
    image: { src: url(`/bibliography/${b.cover}`), alt: `${b.title} cover` }, imageClass: 'drawing' })}
${meta([esc(b.publisher), b.year, `ISBN ${esc(b.isbn)}`])}
<section class="wrap section first cols">
<div class="main">
${contents.map(s => `${label(esc(s.heading))}<div class="prose" style="border-top: 2px solid var(--ink); padding-top: 16px">${s.html}</div>`).join('\n')}
${b.intro ? `<div class="prose">${b.intro}</div>` : ''}
${reviews ? `${label('Reviews')}${reviews.subsections.map(s => `<details><summary><span class="t">${esc(s.heading)}</span>${s.by ? `<span class="by">${esc(s.by)}</span>` : ''}</summary><div class="prose">${s.html}</div></details>`).join('')}` : ''}
</div>
<aside class="aside"><div>${label('About this book')}<dl class="facts">
<div><dt>Edition</dt><dd>${esc(b.description)}</dd></div>
<div><dt>ISBN</dt><dd>${esc(b.isbn)}</dd></div>
</dl></div></aside>
</section>
${pager(null, other && { href: bookUrl(other), label: 'Other book', title: other.title, img: url(`/bibliography/${other.cover}`) })}`;
  return layout({ title: b.title, section: 'bibliography', body, source: srcOf(b) });
}

// ------------------------------------------------------------------ drawings

export function drawingsPage(site) {
  const { list, featured } = site.drawings;
  const f = list.find(d => d.file === featured);
  const sorted = [...list].sort((a, b) => titleSort(a.title).localeCompare(titleSort(b.title)));
  const img = d => url(`/drawings/${d.file}`);
  const body = `${hero({ crumb: 'David Berman', title: 'Drawings', image: { src: img(f), alt: `${f.title}, a drawing by David Berman` }, imageClass: 'drawing' })}
${meta([plural(list.length, 'drawing'), `Above: ${esc(f.title)}`, `More in <a href="${url('/bibliography/the-portable-february.html')}" style="text-decoration: underline">The Portable February</a>`])}
<section class="wrap section first">
${label('A–Z')}
<div class="drawings">
${sorted.map(d => `<figure><a href="${img(d)}"><img src="${img(d)}" alt="${esc(d.title)}, a drawing by David Berman" loading="lazy"></a><figcaption>${esc(d.title)}</figcaption></figure>`).join('\n')}
</div>
</section>`;
  return layout({ title: 'Drawings', section: 'drawings', body, source: 'drawings/index.md' });
}

// ------------------------------------------------------------------ tablature

// Open and barre shapes, low E to high e. x = muted.
const SHAPES = {
  C: 'x32010', D: 'xx0232', E: '022100', F: '133211', G: '320003', A: 'x02220', B: 'x24442',
  Am: 'x02210', Bm: 'x24432', Cm: 'x35543', Dm: 'xx0231', Em: '022000', Fm: '133111', Gm: '355333',
  'F#m': '244222', 'C#m': 'x46654', 'G#m': '466444', Bb: 'x13331', Eb: 'x68886', 'F#': '244322', 'C#': 'x46664', Ab: '466544',
  A7: 'x02020', B7: 'x21202', C7: 'x32310', D7: 'xx0212', E7: '020100', G7: '320001', 'F#7': '242322',
  Amaj7: 'x02120', Bmaj7: 'x24342', Cmaj7: 'x32000', Dmaj7: 'xx0222', Emaj7: '021100', Fmaj7: 'xx3210', Gmaj7: '320002',
  Am7: 'x02010', Dm7: 'xx0211', Em7: '022030', 'C#m7': 'x46454',
  Asus4: 'x02230', Asus2: 'x02200', Dsus4: 'xx0233', Dsus2: 'xx0230', Esus4: '022200', G6: '320000', Cadd9: 'x32030',
};

export function chordsIn(text) {
  const found = new Set();
  // Skip tab staff lines such as "B|--5--|": their string names are not chords.
  text = text.replace(/^\s*[A-Ga-g][#b]?\|.*$/gm, '');
  // "B string" names a string, not a chord.
  for (const [, c] of text.matchAll(/(?<![\w#])([A-G][#b]?(?:maj7|m7|m|7|sus[24]|add9|6)?)(?![\w#]|\s+strings?\b)/g)) found.add(c);
  return [...found].filter(c => SHAPES[c]);
}

// frets: low string to high, numbers or null (not played). note: a line under the name, e.g. the tuning.
function chordSvg(name, frets = SHAPES[name].split('').map(c => c === 'x' ? null : Number(c)), note = '') {
  const played = frets.filter(f => f > 0);
  const base = Math.max(...played) > 4 ? Math.min(...played) : 1;
  const x = i => 10 + i * 11;
  const y = f => 14 + (f - base + 0.5) * 14;
  const lines = [];
  for (let i = 0; i < 6; i++) lines.push(`<line x1="${x(i)}" y1="14" x2="${x(i)}" y2="84" />`);
  for (let f = 0; f <= 5; f++) lines.push(`<line x1="10" y1="${14 + f * 14}" x2="65" y2="${14 + f * 14}"${f === 0 && base === 1 ? ' stroke-width="3"' : ''} />`);
  const marks = frets.map((f, i) => f === null ? `<text x="${x(i)}" y="10" text-anchor="middle">×</text>`
    : f === 0 ? `<circle cx="${x(i)}" cy="6" r="3" fill="none" />`
    : `<circle cx="${x(i)}" cy="${y(f)}" r="4.5" fill="currentColor" />`).join('');
  const baseLabel = base > 1 ? `<text x="73" y="${y(base) + 3}">${base}fr</text>` : '';
  const label = frets.map(f => f ?? 'x').join(' ');
  return `<figure><svg width="96" height="90" viewBox="0 0 96 90" role="img" aria-label="${esc(name)} chord${note ? `, ${esc(note)}` : ''}: ${label}" stroke="currentColor" font-family="IBM Plex Mono, monospace" font-size="9">${lines.join('')}${marks}${baseLabel}</svg><figcaption>${esc(name)}${note ? `<br><span class="small">${esc(note)}</span>` : ''}</figcaption></figure>`;
}

// Front matter "shapes" entries for one song, as diagrams with the tuning under each.
function songShapes(tab, heading) {
  const sets = (tab.shapes ?? []).filter(s => s.song === heading);
  if (!sets.length) return '';
  const figs = sets.flatMap(s => Object.entries(s.chords).map(([name, f]) =>
    chordSvg(name, String(f).trim().split(/\s+/).map(v => v === 'x' ? null : Number(v)),
      [s.guitar, s.tuning].filter(Boolean).join(', '))));
  return `<div class="chords" style="margin-bottom: 24px">${figs.join('')}</div>`;
}

const tabUrl = t => url(`/tablature/${t.slug}.html`);

export function tabsIndexPage(site) {
  const body = `${hero({ crumb: 'Guitar chords', title: 'Tablature' })}
${meta([plural(site.tabs.length, 'album'), 'Standard tuning unless noted', 'Transcribed by fans'])}
<section class="wrap section first">
${label('Albums')}
<div class="covers" style="border-top: 2px solid var(--ink); padding-top: 24px">
${site.tabs.map(t => `<a href="${tabUrl(t)}"><img src="${coverUrl(t.albumRecord)}" alt="${esc(t.albumTitle)} cover"><span class="t">${esc(t.albumTitle)}</span><span class="small">${plural(t.sections.length, 'song')}</span></a>`).join('\n')}
</div>
</section>`;
  return layout({ title: 'Tablature', section: 'tablature', body });
}

export function tabPage(tab, site) {
  const r = tab.albumRecord;
  const switcher = site.tabs.map(t => `<a href="${tabUrl(t)}"${t === tab ? ' aria-current="page"' : ''} style="padding: 10px 14px; border: 1px solid var(--placeholder)">${esc(t.albumTitle)}</a>`).join('');
  // Chord diagrams are standard-tuning shapes, so leave out songs in other tunings,
  // and songs with their own shapes in front matter (drawn in the song's section).
  const own = new Set((tab.shapes ?? []).map(s => s.song));
  const shapes = chordsIn(tab.sections.filter(s => !own.has(s.heading) && !/^tuning:?[ \t]+(?![ \t]|standard)/im.test(s.text)).map(s => s.text).join('\n'));

  const body = `<section class="hero with-image"><div class="wrap" style="justify-content: space-between">
<div style="flex: 1 1 520px">${`<p class="crumb"><a href="${url('/tablature/')}">Tablature</a> / Guitar chords</p><h1>${esc(tab.albumTitle)}</h1>`}</div>
<a href="${recordUrl(r)}"><img src="${coverUrl(r)}" alt="${esc(r.title)} record page" style="width: 160px; height: 160px; object-fit: cover; margin-bottom: -2px"></a>
</div></section>
${meta(['Standard tuning unless noted', plural(tab.sections.length, 'song'), 'Transcribed by fans', `<a href="${ISSUES}" style="text-decoration: underline">Suggest a correction</a>`])}
<nav class="wrap switcher" aria-label="Albums" style="padding-top: 40px">${switcher}</nav>

<div class="wrap cols" style="padding-top: 56px">
<aside class="aside" style="flex: 1 1 220px; max-width: 260px">
<div>${label('Songs')}<ol class="list">${tab.sections.map(s => `<li style="padding: 7px 0"><a href="#${s.id}">${esc(s.heading)}</a></li>`).join('')}</ol></div>
${shapes.length ? `<div>${label('Shapes on this page')}<div class="chords" style="border-top: 2px solid var(--ink); padding-top: 16px">${shapes.map(c => chordSvg(c)).join('')}</div></div>` : ''}
</aside>
<div class="main" style="flex: 999 1 560px; border-top: 2px solid var(--ink)">
${tab.sections.map(s => {
    const n = r.tracks.findIndex(t => t.song && t.song === s.song?.slug) + 1;
    return `<section id="${s.id}" style="padding: 36px 0; border-bottom: 1px solid var(--rule)">
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px 24px; margin-bottom: 20px">
<h2 style="margin: 0; font-size: 34px; line-height: 1.05">${esc(s.heading)}</h2>
<span class="small">${[n && `Track ${n}`, s.song && `<a href="${songUrl(s.song)}" style="text-decoration: underline">Song page</a>`].filter(Boolean).join(' · ')}</span>
</div>
${s.progression.length ? `<dl style="margin: 0 0 20px; display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: 8px 16px; align-items: baseline">${s.progression.map(([k, v]) =>
      `<dt class="small" style="text-transform: uppercase; letter-spacing: 0.08em">${esc(k)}</dt><dd style="margin: 0; font-family: var(--mono); font-size: 16px; font-weight: 500">${esc(v)}</dd>`).join('')}</dl>` : ''}
${songShapes(tab, s.heading)}
<div class="prose tab-body">${s.html}</div>
</section>`;
  }).join('\n')}
</div>
</div>`;
  return layout({ title: `${tab.albumTitle} guitar chords`, section: 'tablature', body, source: srcOf(tab),
    footer: `<p>The Cord Suit, a Silver Jews archive since 1997. Tabs are fan transcriptions and may be wrong. <a href="${url('/#credits')}">Credits and contributors</a> · <a href="${url('/contributing.html')}">How to contribute</a></p>` });
}

// ------------------------------------------------------------------ news and reviews

// A standalone page of prose, such as the contributing guide.
export function textPage({ title, html, source }) {
  const body = `${hero({ crumb: 'The Cord Suit', title })}
<section class="wrap section first"><div class="prose">${html}</div></section>`;
  return layout({ title, section: null, body, source });
}

export function listPage({ title, crumb, items, section, note }) {
  const body = `${hero({ crumb, title })}
${meta([plural(items.length, 'page'), note])}
<section class="wrap section first">
<div class="list">
${items.map(a => `<a class="row" href="${articleUrl(a)}"><span class="t">${esc(a.title)}</span><span class="tag">${a.words.toLocaleString('en-GB')} words</span></a>`).join('\n')}
</div>
</section>`;
  return layout({ title, section, body });
}
