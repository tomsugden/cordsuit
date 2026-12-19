// Build the site into _site/.
//
//   node build.js            links use the /cordsuit base path (GitHub Pages)
//   BASE= node build.js      links from the site root, for local preview

import { rm, mkdir, writeFile, readFile, readdir, copyFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';
import { readDir, readDoc, normTitle, slugify } from './content.js';
import * as T from './templates.js';

const OUT = '_site';
const CONTENT_DIRS = ['songs', 'discography', 'articles', 'gigs', 'drawings', 'tablature',
  'bibliography', 'poems', 'writing', 'reviews', 'news'];

// ------------------------------------------------------------------ load

const md = text => marked.parse(text ?? '');

// Flatten a doc: front matter fields, plus slug, dir, body and html.
function flat(doc, dir) {
  return { ...doc.data, slug: doc.slug, dir, body: doc.body, html: md(doc.body) };
}

async function loadDir(dir) {
  return (await readDir(dir)).filter(d => d.slug !== 'index' && d.data && !d.data.redirect).map(d => flat(d, dir));
}

// Split markdown on "## " headings: intro text, then [{heading, html, subsections}].
function splitSections(body) {
  const parts = body.split(/^## /m);
  const intro = parts.shift().trim();
  const sections = parts.map(p => {
    const [heading, ...rest] = p.split('\n');
    const text = rest.join('\n');
    const subs = text.split(/^### /m).slice(1).map(s => {
      const [h, ...r] = s.split('\n');
      let t = r.join('\n').trim();
      const by = t.match(/^_By ([^_]+)_\s*\n/);
      if (by) t = t.slice(by[0].length);
      return { heading: h.trim(), by: by?.[1], html: md(t) };
    });
    return { heading: heading.trim(), html: md(text), subsections: subs };
  });
  return { intro: intro ? md(intro) : '', sections };
}

async function load() {
  const songs = await loadDir('songs');
  const records = (await loadDir('discography')).filter(r => r.tracks).sort((a, b) => a.year - b.year);
  for (const r of records) Object.assign(r, splitSections(r.body));

  const gigs = (await loadDir('gigs')).sort((a, b) => a.date.localeCompare(b.date));
  const articles = await loadDir('articles');
  const tabs = await loadDir('tablature');
  const drawingsDoc = (await readDoc('drawings/index.md')).data;
  const home = await readDoc('index.md');

  return {
    songs, records, gigs, articles, tabs,
    discography: (await readDoc('discography/index.md')).data,
    drawings: { list: drawingsDoc.drawings, featured: drawingsDoc.featured },
    home: { ...home.data, html: md(home.body) },
    books: await loadDir('bibliography'),
    poems: await loadDir('poems'),
    writing: await loadDir('writing'),
    news: await loadDir('news'),
    reviews: await loadDir('reviews'),
  };
}

// ------------------------------------------------------------------ derive

const wordCount = text => (text.replace(/<[^>]+>|\]\([^)]*\)/g, ' ').match(/[\w’'-]+/g) ?? []).length;

// Interviews: paragraphs that start "DB: ..." get the speaker in a gutter.
// David Berman's turns are always labelled DCB, whatever the source used.
// Only labels used three or more times count, so "Thus: ..." in prose is left alone.
const BERMAN = /^(david|dave|db|dcb|d|berman|david berman)$/i;
const TURN = /<p>(?:<strong>)?([A-Z][A-Za-z.!]*(?: [A-Z][a-z]+)?):(?:<\/strong>)?\s*/g;

function markTurns(html) {
  const counts = new Map();
  for (const [, who] of html.matchAll(TURN)) counts.set(who, (counts.get(who) ?? 0) + 1);
  const speakers = new Set([...counts].filter(([, n]) => n >= 3).map(([w]) => w));
  if (speakers.size < 2) return html;
  return html.replace(/<p>(?:<strong>)?([A-Z][A-Za-z.!]*(?: [A-Z][a-z]+)?):(?:<\/strong>)?\s*([\s\S]*?)<\/p>/g, (m, who, rest) =>
    speakers.has(who)
      ? (BERMAN.test(who)
        ? `<div class="turn"><span class="who berman">DCB</span><p>${rest}</p></div>`
        : `<div class="turn"><span class="who">${who}</span><p>${rest}</p></div>`)
      : m);
}

function tabSections(tab, songsByNorm) {
  return tab.body.split(/^## /m).slice(1).map(part => {
    const [heading, ...rest] = part.split('\n');
    const text = rest.join('\n');
    const excerpt = text.replace(/<pre>[\s\S]*?<\/pre>/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').split('\n')
      .map(l => l.replace(/\s+$/, '')).filter(Boolean).slice(0, 6).join('\n');
    // "Verse: C Em F C" lines outside <pre> become the progression list; the rest is rendered as markdown.
    const progression = [];
    const rest2 = text.split(/(<pre>[\s\S]*?<\/pre>)/).map(part => part.startsWith('<pre>') ? part
      : part.replace(/^(Verse|Chorus|Intro|Outro|Bridge)([^:\n]{0,20}):[ \t]*(\S.*?)[ \t]*$/gm, (m, k, extra, v) => {
        progression.push([(k + extra).trim(), v]);
        return '';
      })).join('');
    return { heading: heading.trim(), id: slugify(heading), text, excerpt, progression, html: md(rest2),
      song: songsByNorm.get(normTitle(heading)) };
  });
}

function derive(d) {
  const songs = new Map(d.songs.map(s => [s.slug, s]));
  const songsByTitle = new Map(d.songs.map(s => [s.title, s]));
  const songsByNorm = new Map(d.songs.map(s => [normTitle(s.title), s]));
  const records = new Map(d.records.map(r => [r.slug, r]));

  for (const s of d.songs) {
    s.appearsOn = [];
    s.gigs = d.gigs.filter(g => [...(g.setlist ?? []), ...(g.encore ?? [])].includes(s.title));
    s.articles = d.articles.filter(a => a.songs?.includes(s.slug));
  }
  for (const r of d.records) {
    r.tracks.forEach((t, i) => {
      const s = t.song && songs.get(t.song);
      if (s) s.appearsOn.push({ record: r, n: i + 1 });
    });
    r.articles = d.articles.filter(a => a.records?.includes(r.slug));
  }
  for (const s of d.songs) s.album = s.appearsOn.find(x => x.record.type === 'album');

  for (const a of [...d.articles, ...d.news, ...d.reviews, ...d.writing, ...d.poems]) a.words = wordCount(a.body);
  for (const a of d.articles) a.html = markTurns(a.html);
  for (const b of d.books) Object.assign(b, splitSections(b.body));

  for (const tab of d.tabs) {
    tab.albumRecord = records.get(tab.album);
    tab.albumTitle = tab.albumRecord.title;
    tab.sections = tabSections(tab, songsByNorm);
    for (const sec of tab.sections) {
      if (sec.song && !sec.song.tab) sec.song.tab = { page: tab, id: sec.id, excerpt: sec.excerpt };
    }
  }

  d.tabs.sort((a, b) => a.albumRecord.year - b.albumRecord.year);

  return {
    ...d,
    songs, songsByTitle,
    songList: [...d.songs].sort((a, b) => a.title.localeCompare(b.title)),
    records: d.records,
    albums: d.records.filter(r => r.type === 'album'),
    articlesAZ: [...d.articles].sort((a, b) => T.titleSort(a.title).localeCompare(T.titleSort(b.title))),
  };
}

// ------------------------------------------------------------------ write

async function write(rel, html) {
  const file = path.join(OUT, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

async function render(site) {
  await write('index.html', T.homePage(site));
  const contributing = await readDoc('contributing.md');
  await write('contributing.html', T.textPage({ title: contributing.data.title, html: md(contributing.body), source: 'contributing.md' }));

  await write('discography/index.html', T.recordsPage(site, site.discography.compilations, site.discography.other_singles));
  for (const r of site.records) await write(`discography/${r.slug}.html`, T.recordPage(r, site));

  await write('songs/index.html', T.songsPage(site));
  await write('songs/a-z.html', T.songsAZPage(site));
  for (const s of site.songList) await write(`songs/${s.slug}.html`, T.songPage(s, site));

  await write('articles/index.html', T.articlesPage(site));
  const all = site.articlesAZ;
  for (const [i, a] of all.entries()) await write(`articles/${a.slug}.html`, T.articlePage(a, site,
    { crumb: `<a href="${T.url('/articles/')}">Articles</a>${a.source?.name ? ` / ${T.esc(a.source.name)}` : ''}${a.sort_date ? `, ${a.sort_date.slice(0, 4)}` : ''}`,
      section: 'articles', prev: all[i - 1], next: all[i + 1], aside: true }));

  await write('gigs/index.html', T.gigsPage(site));
  for (const g of site.gigs) await write(`gigs/${g.slug}.html`, T.gigPage(g, site));
  await write('gigs/tours.html', T.redirectPage('/gigs/'));

  await write('bibliography/index.html', T.booksPage(site));
  for (const b of site.books) await write(`bibliography/${b.slug}.html`, T.bookPage(b, site));
  for (const [dir, list, poem] of [['writing', site.writing, false], ['poems', site.poems, true]]) {
    for (const [i, p] of list.entries()) await write(`${dir}/${p.slug}.html`, T.articlePage(p, site,
      { crumb: `<a href="${T.url('/bibliography/')}">Books</a> / ${poem ? 'Poems' : 'Prose'}`, section: 'bibliography',
        prev: list[i - 1], next: list[i + 1], aside: false, poem }));
  }

  await write('drawings/index.html', T.drawingsPage(site));
  await write('tablature/index.html', T.tabsIndexPage(site));
  for (const t of site.tabs) await write(`tablature/${t.slug}.html`, T.tabPage(t, site));

  // News, newest first by the year in the title; reviews A–Z.
  const firstYear = a => Number(a.title.match(/\d{4}/)?.[0] ?? 0);
  const news = [...site.news].sort((a, b) => firstYear(b) - firstYear(a));
  const reviews = [...site.reviews].sort((a, b) => T.titleSort(a.title).localeCompare(T.titleSort(b.title)));
  await write('news/index.html', T.listPage({ title: 'News', crumb: 'From the old site', items: news, section: null, note: '2003–2011' }));
  await write('reviews/index.html', T.listPage({ title: 'Reviews', crumb: 'Press', items: reviews, section: 'articles', note: 'Collected reviews by record' }));
  for (const [dir, list, crumb, section] of [['news', news, 'News', null], ['reviews', reviews, 'Reviews', 'articles']]) {
    for (const [i, a] of list.entries()) await write(`${dir}/${a.slug}.html`, T.articlePage(a, site,
      { crumb: `<a href="${T.url(`/${dir}/`)}">${crumb}</a>`, section, prev: list[i - 1], next: list[i + 1], aside: false }));
  }

  // Old URLs that now live elsewhere.
  for (const dir of CONTENT_DIRS) {
    for (const doc of await readDir(dir)) {
      if (doc.data?.redirect) await write(`${dir}/${doc.slug}.html`, T.redirectPage(doc.data.redirect));
    }
  }
}

async function copyAssets() {
  for (const dir of CONTENT_DIRS) {
    for (const name of await readdir(dir)) {
      if (/\.(jpe?g|gif|png)$/i.test(name)) {
        await mkdir(path.join(OUT, dir), { recursive: true });
        await copyFile(path.join(dir, name), path.join(OUT, dir, name));
      }
    }
  }
  await copyFile('styles.css', path.join(OUT, 'styles.css'));
  await mkdir(path.join(OUT, 'icons'), { recursive: true });
  for (const name of await readdir('icons')) await copyFile(path.join('icons', name), path.join(OUT, 'icons', name));
  await writeFile(path.join(OUT, '.nojekyll'), '');
}

// ------------------------------------------------------------------ check links

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p));
    else out.push(p);
  }
  return out;
}

async function isFile(p) {
  try { return (await stat(p)).isFile(); } catch { return false; }
}

// Every internal href/src must point at a file in _site.
async function checkLinks() {
  const broken = [];
  for (const file of (await walk(OUT)).filter(f => f.endsWith('.html'))) {
    const html = await readFile(file, 'utf8');
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
      if (/^(https?:|mailto:|#|data:)/i.test(ref) || ref === '') continue;
      let p = ref.replace(/[#?].*$/, '');
      if (p.startsWith('/')) {
        if (T.BASE && !p.startsWith(T.BASE + '/') && p !== T.BASE) { broken.push(`${file}: ${ref} (outside ${T.BASE})`); continue; }
        p = path.join(OUT, p.slice(T.BASE.length));
      } else {
        p = path.join(path.dirname(file), decodeURIComponent(p));
      }
      if (p.endsWith('/') || p === OUT) p = path.join(p, 'index.html');
      if (!(await isFile(p))) broken.push(`${file}: ${ref}`);
    }
  }
  if (broken.length) {
    console.error(`Broken internal links (${broken.length}):\n${[...new Set(broken)].join('\n')}`);
    process.exit(1);
  }
}

// ------------------------------------------------------------------ main

async function main() {
  await rm(OUT, { recursive: true, force: true });
  const site = derive(await load());
  await render(site);
  await copyAssets();
  await checkLinks();
  console.log(`Built ${OUT}/ (base "${T.BASE}").`);
}

await main();
