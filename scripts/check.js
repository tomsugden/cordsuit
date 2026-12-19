// Validate content front matter and cross-references. Exits 1 on any error.
//
//   node scripts/check.js

import { access, readdir } from 'node:fs/promises';
import { readDir, readDoc, normTitle } from '../content.js';

const errors = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);

async function exists(file) {
  try { await access(file); return true; } catch { return false; }
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

async function main() {
  const songs = (await readDir('songs')).filter(d => d.slug !== 'index');
  const records = (await readDir('discography')).filter(d => d.data?.tracks);
  const songSlugs = new Set(songs.map(s => s.slug));
  const recordSlugs = new Set(records.map(r => r.slug));
  const knownTitles = new Set([
    ...songs.map(s => s.data.title),
    ...records.flatMap(r => r.data.tracks.map(t => t.title)),
  ]);

  for (const s of songs) {
    if (!s.data?.title) err(s.file, 'missing title');
    for (const c of s.data.covers ?? []) {
      if (!c.artist || !c.kind || !c.year) err(s.file, `cover needs artist, kind and year: ${JSON.stringify(c)}`);
    }
  }

  for (const r of records) {
    const d = r.data;
    if (!['album', 'EP', 'single'].includes(d.type)) err(r.file, `type must be album, EP or single, not ${d.type}`);
    if (!d.year) err(r.file, 'missing year');
    if (d.cover && !(await exists(`discography/${d.cover}`))) err(r.file, `cover not found: ${d.cover}`);
    for (const t of d.tracks) {
      if (!t.title) err(r.file, 'track with no title');
      if (t.song && !songSlugs.has(t.song)) err(r.file, `track links to missing song: ${t.song}`);
    }
  }

  for (const g of await readDir('gigs')) {
    const d = g.data;
    if (g.slug === 'index') continue;
    if (g.slug === 'tours') {
      for (const t of d.tours ?? []) for (const x of t.dates) {
        if (!ISO.test(x.date)) err(g.file, `bad date ${x.date}`);
      }
      continue;
    }
    for (const k of ['venue', 'location', 'date', 'tour']) if (!d[k]) err(g.file, `missing ${k}`);
    if (!ISO.test(d.date) || !g.slug.startsWith(d.date)) err(g.file, `date ${d.date} must be YYYY-MM-DD and match the filename`);
    for (const s of [...(d.setlist ?? []), ...(d.encore ?? [])]) {
      // A cover is written "Title (Artist)" and need not match a song.
      if (!knownTitles.has(s) && !/\(.+\)$/.test(s)) err(g.file, `setlist entry is not a known song title: ${s}`);
    }
    for (const v of d.videos ?? []) {
      if (!/^[\w-]{11}$/.test(v.id ?? '')) err(g.file, `bad YouTube id ${v.id}`);
      for (const k of ['title', 'by', 'length']) if (!v[k]) err(g.file, `video ${v.id} missing ${k}`);
    }
  }

  for (const a of await readDir('articles')) {
    if (a.slug === 'index') continue;
    const d = a.data;
    if (!d.title) err(a.file, 'missing title');
    if (d.author && (!d.author.name || /^unkn/i.test(d.author.name))) err(a.file, 'author name missing or "Unknown": remove author instead');
    if (d.source && /^unkn/i.test(d.source.name ?? '')) err(a.file, 'source name "Unknown": remove it instead');
    if (d.sort_date && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(d.sort_date)) err(a.file, `bad sort_date ${d.sort_date}`);
    for (const s of d.songs ?? []) if (!songSlugs.has(s)) err(a.file, `unknown song ${s}`);
    for (const r of d.records ?? []) if (!recordSlugs.has(r)) err(a.file, `unknown record ${r}`);
  }

  for (const t of await readDir('tablature')) {
    if (t.slug === 'index') continue;
    const album = records.find(r => r.slug === t.data.album);
    if (!album) { err(t.file, `album not found: ${t.data.album}`); continue; }
    // A heading may also be a song from a single, e.g. Self-Ignition.
    const tracks = new Set([...album.data.tracks.map(x => x.title), ...songs.map(s => s.data.title)].map(normTitle));
    for (const [, h] of t.body.matchAll(/^## (.+)$/gm)) {
      if (!tracks.has(normTitle(h))) err(t.file, `heading is not a track on ${album.data.title} or a song: ${h}`);
    }
    const headings = new Set([...t.body.matchAll(/^## (.+)$/gm)].map(m => m[1].trim()));
    for (const s of t.data.shapes ?? []) {
      if (!headings.has(s.song)) err(t.file, `shapes: no "## ${s.song}" heading`);
      if (!s.tuning) err(t.file, `shapes: ${s.song} has no tuning`);
      for (const [name, f] of Object.entries(s.chords ?? {})) {
        if (!/^(x|\d{1,2})( (x|\d{1,2})){5}$/.test(String(f).trim())) err(t.file, `shapes: ${s.song} ${name} needs six frets or x: ${f}`);
      }
    }
  }

  const drawings = await readDoc('drawings/index.md');
  const listed = new Set(drawings.data.drawings.map(d => d.file));
  for (const f of listed) if (!(await exists(`drawings/${f}`))) err(drawings.file, `missing image ${f}`);
  for (const f of await readdir('drawings')) {
    if (/\.(gif|jpe?g|png)$/.test(f) && !listed.has(f)) err(drawings.file, `image not listed: ${f}`);
  }
  if (!listed.has(drawings.data.featured)) err(drawings.file, `featured drawing not listed: ${drawings.data.featured}`);

  for (const b of await readDir('bibliography')) {
    if (b.slug === 'index') continue;
    if (!b.data) { err(b.file, 'no front matter'); continue; }
    if (b.data.cover && !(await exists(`bibliography/${b.data.cover}`))) err(b.file, `cover not found: ${b.data.cover}`);
  }

  for (const dir of ['poems', 'writing', 'news', 'reviews']) {
    for (const d of await readDir(dir)) if (!d.data?.title) err(d.file, 'missing title');
  }

  if (errors.length) {
    console.error(errors.join('\n'));
    console.error(`\n${errors.length} problem(s).`);
    process.exit(1);
  }
  console.log('Content OK.');
}

await main();
