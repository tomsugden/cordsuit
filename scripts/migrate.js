// One-off migration: move metadata the build needs into front matter and
// fix data errors in the source files. Run once, review the diff, commit.
// Kept in the repo as a record of what changed; see CHANGES.md.
// It has already been run. It expects the original content, so running it
// again on the migrated files will fail. Later hand edits are listed in
// CHANGES.md and are not in this script.
//
//   node scripts/migrate.js

import { readFile, writeFile, unlink } from 'node:fs/promises';
import { readDir, readDoc, writeDoc, normTitle } from '../content.js';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july',
  'august', 'september', 'october', 'november', 'december'];

// ---------------------------------------------------------------- records

// From discography/discography.md (old wiki tables) and each record's
// "Released ..." line. The Arizona Record is classed as an EP.
const RECORDS = {
  'starlite-walker': { type: 'album', order: 'First album', year: 1994, label: 'Drag City / Domino', formats: ['CD', 'LP', 'Cassette'],
    catalogue: [['Drag City', 'DC55', 'US'], ['Domino', 'WIG15', 'Europe']] },
  'the-natural-bridge': { type: 'album', order: 'Second album', year: 1996, label: 'Drag City / Domino', formats: ['CD', 'LP'],
    catalogue: [['Drag City', 'DC101', 'US'], ['Domino', 'WIG28', 'Europe']] },
  'american-water': { type: 'album', order: 'Third album', year: 1998, label: 'Drag City / Domino', formats: ['CD', 'LP'],
    catalogue: [['Drag City', 'DC149', 'US'], ['Domino', 'WIG56', 'Europe']] },
  'bright-flight': { type: 'album', order: 'Fourth album', year: 2001, label: 'Drag City / Domino', formats: ['CD', 'LP'],
    catalogue: [['Drag City', 'DC215', 'US'], ['Domino', 'WIG106', 'Europe']] },
  'tanglewood-numbers': { type: 'album', order: 'Fifth album', year: 2005, label: 'Drag City', formats: ['CD', 'LP'],
    released: '2005-10-18', catalogue: [['Drag City', 'DC297']] },
  'lookout-mountain-lookout-sea': { type: 'album', order: 'Sixth album', year: 2008, label: 'Drag City', formats: ['CD', 'LP'],
    released: '2008-06-17', catalogue: [['Drag City', 'DC358']] },
  'dime-map-of-the-reef': { type: 'EP', year: 1992, label: 'Drag City', formats: ['7"'], catalogue: [['Drag City', 'DC19']] },
  'the-arizona-record': { type: 'EP', year: 1993, label: 'Drag City', formats: ['12"', 'CD'], catalogue: [['Drag City', 'DC28']] },
  'silver-jews-and-nico': { type: 'single', year: 1993, label: 'Chunk', formats: ['7"'], catalogue: [['Chunk', 'CH4510']],
    note: 'The Sabellion Rebellion / Old New York, as Silver Jews and Nico' },
  'hot-as-hell-live-1993': { type: 'single', year: 1999, label: 'Sea Note', formats: ['7"'] },
  'tennessee': { type: 'single', year: 2001, label: 'Drag City', formats: ['12"', 'CD'], catalogue: [['Drag City', 'DC216']] },
};

// Credits paragraphs rewritten as role -> names.
const CREDITS = {
  'american-water': {
    'Band': 'Tim Barnes, D.C. Berman, Michael Fellows, Steve Malkmus, Chris Stroffolino',
    'Produced by': 'Nicolas Vernhes and The Silver Jews',
    'Recorded at': 'The Rare Book Room, Brooklyn',
    'Mastered at': 'Abbey Road, London',
    'Cover painting': 'Chris Kysor' },
  'bright-flight': {
    'Musicians': 'David Berman, Mike Fellows, Tim Barnes, William Tyler, Tony Crow, Paul Niehaus, Cassie Marrett',
    'Engineered and produced by': 'Mark Nevers',
    'Assistant producer': 'Michael Fellows',
    'Recorded at': 'Hum Depot, Berry Hill, TN',
    'Mixed at': 'Wedgetone, Nashville, TN',
    'Mastered at': 'Abbey Rd., London, August 2001' },
  'lookout-mountain-lookout-sea': {
    'Recorded at': 'Marble Valley of Lexington, Virginia and Lake Fever Productions of Nashville, Tennessee, March 2007 – October 2007' },
  'starlite-walker': {
    'Band': 'David Berman, Steve Malkmus, Bob Nastanovich, John Steve West',
    'Auxiliary Joos': 'Doug Easley, Dan Mackta, Davis McCain, Andra Sherman',
    'Recorded at': 'Easley Recordings, Memphis, TN, late June 1994' },
  'tanglewood-numbers': {
    'Produced by': 'David Berman, January–June 2005',
    'Music recorded by': 'Mark Nevers at Beech House, Nashville',
    'Vocals recorded by': 'David Henry at Truetone, Nashville',
    'Mixed by': 'Joe Funderburk with John St. West at Dragonstone, Nashville',
    'Mastered by': 'Roger Seibel at SAE, Phoenix',
    'Replication engineer': 'Avi Korine' },
  'the-arizona-record': {
    'Band': 'D.C. Berman, Hazel Figurine, R. Nastanovich',
    'Recorded at': 'Along the Shores of the Secretary 200 Studios, Morgan City, Miss., July 1992',
    'Front cover': '"Double Image of a Ranger with Underground City" by Steve Keene, Charlottesville, Virginia' },
  'the-natural-bridge': {
    'Band': 'David Berman, Matt Hunter, Rian Murphy, Peyton Pinkerton, Michael Deming',
    'Produced by': 'Rian Murphy and the Shadwell Cougars',
    'Engineered and mixed by': 'Michael Deming and Thom Monahan',
    'Cover art': 'Mike Flood' },
};

const COMPILATIONS = [
  { song: "I'm Gonna Love the Hell Out of You (demo)", release: 'CD sampler', label: 'Jane Magazine', format: 'CD', year: 2001 },
  { song: 'Send in the Clouds', release: 'Domino sampler CD', label: 'Circuit Magazine', format: 'CD', year: 2001 },
  { song: 'The Wild Kindness', release: 'Domino on the Wire', label: 'The Wire', format: 'CD', year: 1999 },
  { song: 'Black and Brown Blues', release: 'The Hits Hurt sampler CD', label: 'Domino', format: 'CD', year: 1996 },
  { song: 'Good Advices', release: 'Hotel Massachusetts', label: 'Chunk Records', format: 'CD', year: 1994 },
  { song: 'Famous Eyes', release: 'Hey Drag City', label: 'Drag City / Domino', format: 'CD', year: 1994 },
];

// Removes a "## Heading" section (up to the next ## heading) and returns [section, rest].
function cutSection(body, heading) {
  const re = new RegExp(`^## ${heading}\\s*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm');
  const m = body.match(re);
  if (!m) return ['', body];
  return [m[1], body.replace(m[0], '')];
}

async function migrateRecords() {
  for (const slug of Object.keys(RECORDS)) {
    const file = `discography/${slug}.md`;
    const { data, body: original } = await readDoc(file);
    const r = RECORDS[slug];
    let body = original;

    const img = body.match(/^!\[[^\]]*\]\(([^)]+)\)\s*$/m);
    body = body.replace(/^!\[[^\]]*\]\([^)]+\)\s*$/m, '');

    const [tracklist, rest1] = cutSection(body, 'Tracklisting');
    const [, rest2] = cutSection(rest1, 'Credits');
    body = rest2;

    const tracks = tracklist.split('\n')
      .map(l => l.match(/^\s*(?:\d+\.|-)\s+(.*\S)\s*$/)).filter(Boolean)
      .map(([, t]) => {
        const link = t.match(/^\[(.+)\]\(\.\.\/songs\/([^)]+)\.html\)$/);
        return link ? { title: link[1], song: link[2] } : { title: t };
      });

    const out = { title: data.title, type: r.type };
    if (r.order) out.order = r.order;
    if (r.note) out.note = r.note;
    out.year = r.year;
    if (r.released) out.released = r.released;
    out.label = r.label;
    out.formats = r.formats;
    if (r.catalogue) out.catalogue = r.catalogue.map(([label, number, region]) =>
      region ? { label, number, region } : { label, number });
    if (img) out.cover = img[1];
    out.tracks = tracks;
    if (CREDITS[slug]) out.credits = CREDITS[slug];
    out.category = 'discography';

    await writeDoc(file, out, body.replace(/\n{3,}/g, '\n\n'));
  }

  // Hot As Hell: the source said "Seanote (DC28)", which is The Arizona Record's number.
  await replaceIn('discography/hot-as-hell-live-1993.md', 'on Seanote (DC28)', 'on Sea Note');
  // Dime Map: the discography table says 1992, the page said 1993.
  await replaceIn('discography/dime-map-of-the-reef.md', 'Released in 1993', 'Released in 1992');

  const idx = await readDoc('discography/index.md');
  await writeDoc('discography/index.md', {
    title: 'Records', category: 'discography',
    other_singles: [{ title: 'Send in the Clouds', type: 'single', year: 1998, label: 'Domino', formats: ['7"', 'CD5'] }],
    compilations: COMPILATIONS,
  }, idx.body);

  await writeDoc('discography/discography.md', { title: 'Discography', redirect: '/discography/' }, '');
}

// ---------------------------------------------------------------- songs

async function migrateSongs() {
  await replaceIn('songs/smith-and-jones-forever.md', 'title: "Smith &amp; Jones Forever"', 'title: "Smith & Jones Forever"');
  const { data, body } = await readDoc('songs/random-rules.md');
  data.covers = [
    { artist: 'Dean & Britta', release: "L'avventura", kind: 'Album', year: 2003 },
    { artist: 'First Aid Kit', release: 'Tribute single', kind: 'Single', year: 2019 },
    { artist: 'Kevin Morby & William Tyler', release: 'Live, 3 September 2019', kind: 'Live', year: 2019 },
  ];
  await writeDoc('songs/random-rules.md', data, body);
}

// ---------------------------------------------------------------- gigs

const SETLIST_ALIASES = {
  'smith and jones': 'Smith & Jones Forever',
  'getting back into you': "I'm Getting Back Into Getting Back Into You",
  'getting back into getting back into you': "I'm Getting Back Into Getting Back Into You",
  'how can i love you': "How Can I Love You If You Won't Lie Down",
  'how can i love you when you wont lie down': "How Can I Love You If You Won't Lie Down",
  'sometimes a pony': 'Sometimes a Pony Gets Depressed',
  'somtimes a pony gets depressed': 'Sometimes a Pony Gets Depressed',
  'time will break': 'Time Will Break the World',
  'poor fair the good': 'The Poor, The Fair and The Good',
  'poor the fair the good': 'The Poor, The Fair and The Good',
  'poor the fair and the good': 'The Poor, The Fair and The Good',
  'punks in the bearlight': 'Punks in the Beerlight',
  'i loved them every one': 'I Loved Them Every One (T.G. Sheppard cover)',
  'i loved them everyone': 'I Loved Them Every One (T.G. Sheppard cover)',
  'o captain my captain': 'O Captain! My Captain! (Walt Whitman)',
  'oh captain my captain': 'O Captain! My Captain! (Walt Whitman)',
};

const LOCATIONS = {
  'Ubertide Italy': 'Umbertide, Italy',
  'Bercelona, Spain': 'Barcelona, Spain',
};

function tourFor(date) {
  if (date < '2006-04-20') return 'North America, March–April 2006';
  if (date < '2006-05-01') return 'UK, April 2006';
  if (date < '2006-07-01') return 'Europe, June 2006';
  return 'Later in 2006';
}

function canonicalSong(entry, songsByNorm) {
  const raw = String(entry).replace(/_/g, ' ').trim();
  const key = normTitle(raw.replace(/\(.*?\)/g, ' ').replace(/[?]/g, ''));
  const withBrackets = normTitle(raw.replace(/[?]/g, ''));
  return songsByNorm.get(withBrackets) ?? songsByNorm.get(key) ?? SETLIST_ALIASES[key] ?? raw;
}

async function migrateGigs() {
  const songs = await readDir('songs');
  const songsByNorm = new Map(songs.filter(s => s.slug !== 'index').map(s => [normTitle(s.data.title), s.data.title]));

  await unlink('gigs/template.md');

  for (const g of await readDir('gigs')) {
    const m = g.slug.match(/^(\d{4}-\d{2}-\d{2})-/);
    if (!m) continue;
    const d = g.data;
    const out = {};
    out.venue = d.venue;
    out.location = LOCATIONS[d.location] ?? d.location;
    out.date = m[1];
    out.tour = tourFor(m[1]);
    if (d.setlist) out.setlist = d.setlist.filter(s => s !== 'unknown').map(s => canonicalSong(s, songsByNorm));
    if (d.encore) out.encore = d.encore.map(s => canonicalSong(s, songsByNorm));
    if (d.source) out.source = d.source;
    out.category = 'gigs';
    if (g.slug === '2006-04-15-high-noon-saloon-madison') {
      out.venue = 'High Noon Saloon';
      out.location = 'Madison, WI';
    }
    await writeDoc(g.file, out, g.body);
  }

  // tours.md: two lists of dates in different wiki formats -> front matter.
  const tours = await readDoc('gigs/tours.md');
  const t2008 = [...tours.body.matchAll(/^(\d\d)\/(\d\d) (.+)$/gm)]
    .map(([, mm, dd, text]) => ({ date: `2008-${mm}-${dd}`, text: text.replace(/,(?=\S)/g, ', ').trim() }));
  const t2006 = [...tours.body.matchAll(/^\|\| (?:\(\(.*?\|)?\w{3} (\w{3}) (\d+)\)?\)? \|\| (.+?) \|\| (.+?) ?\|\|$/gm)]
    .map(([, mon, day, city, venue]) => ({
      date: `2006-${String(MONTHS.findIndex(x => x.startsWith(mon.toLowerCase())) + 1).padStart(2, '0')}-${day.padStart(2, '0')}`,
      text: `${venue.trim()}, ${city.trim()}`,
    }));
  await writeDoc('gigs/tours.md', {
    title: 'Tours', category: 'gigs',
    tours: [{ name: 'Autumn 2008', dates: t2008 }, { name: 'Summer 2006', dates: t2006 }],
  }, '');
  await writeDoc('gigs/index.md', { title: 'Gigs', category: 'gigs' }, '');
}

// ---------------------------------------------------------------- articles

// Parses free-text dates into YYYY, YYYY-MM or YYYY-MM-DD for sorting.
function sortDate(s) {
  if (!s) return undefined;
  s = String(s).toLowerCase();
  const year4 = s.match(/\b(19|20)\d\d\b/);
  const year2 = s.match(/\b(9\d)\s*$/);
  const year = year4 ? year4[0] : year2 ? `19${year2[1]}` : null;
  if (!year) return undefined;
  const mi = MONTHS.findIndex(m => s.includes(m));
  if (mi < 0) return year;
  const mm = String(mi + 1).padStart(2, '0');
  const day = s.match(/^(\d{1,2})(?:st|nd|rd|th)?\b/) ?? s.match(/\b[a-z]+ (\d{1,2})(?:-\d+)?,/);
  return day ? `${year}-${mm}-${day[1].padStart(2, '0')}` : `${year}-${mm}`;
}

// Titles too short or common to match bare: only count them in quotes or italics.
const STRICT = new Set(['people', 'tennessee', 'dallas', 'new orleans', 'open field', 'pretty eyes',
  'candy jail', 'party barge', 'rebel jew', 'living waters', 'i remember me', 'animal shapes',
  'k hole', 'federal dust', 'we are real', 'introduction ii', 'self ignition', 'there is a place',
  'random rules', 'the wild kindness', 'wild kindness', 'blue arrangements', 'long long gone',
  'silver jews and nico', 'hot as hell live 1993']);

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function titlePattern(title) {
  // Match the title loosely: any punctuation/space between words, & or and.
  const words = title.replace(/&/g, ' and ').split(/[^A-Za-z0-9']+/).filter(Boolean)
    .map(w => w.toLowerCase() === 'and' ? '(?:and|&)' : escapeRe(w).replace(/'/g, "['’]?"));
  return words.join("[\\s,.\\-–—:'’]*");
}

function mentions(text, title) {
  const pat = titlePattern(title);
  if (STRICT.has(normTitle(title))) {
    const re = new RegExp(`(?:["“‘'_*]|<i>|<em>)${pat}[,.!?]?(?:["”’'_*]|</i>|</em>)`, 'i');
    return re.test(text);
  }
  return new RegExp(`\\b${pat}\\b`, 'i').test(text);
}

async function migrateArticles() {
  const songs = (await readDir('songs')).filter(s => s.slug !== 'index');
  const records = Object.keys(RECORDS);
  const recordTitles = {};
  for (const r of records) recordTitles[r] = (await readDoc(`discography/${r}.md`)).data.title;
  recordTitles['lookout-mountain-lookout-sea'] = 'Lookout Mountain';

  for (const a of await readDir('articles')) {
    if (a.slug === 'index') continue;
    const d = a.data;
    if (d.author && /^unkn/i.test(d.author.name ?? '')) delete d.author;
    if (d.author && !d.author.name) delete d.author;
    if (/^unkn/i.test(d.source?.name ?? '')) {
      if (d.source.url) delete d.source.name; else delete d.source;
    }
    if (d.source?.name) d.source.name = d.source.name.replace('&amp;', '&').replace('Provincilizm', 'Provincializm');
    if (d.date) d.date = String(d.date).replace('Septempber', 'September').trim();
    const sd = sortDate(d.date);
    if (sd) d.sort_date = sd;
    else delete d.sort_date;

    const text = a.body.replace(/\]\([^)]*\)/g, ']');
    const s = songs.filter(x => mentions(text, x.data.title)).map(x => x.slug);
    const r = records.filter(x => mentions(text, recordTitles[x]));
    if (s.length) d.songs = s; else delete d.songs;
    if (r.length) d.records = r; else delete d.records;
    await writeDoc(a.file, d, a.body);
  }
}

// ---------------------------------------------------------------- wiki links

// Old Tavi wiki syntax left over in a few files: "(http://url Link text)" and "((Page))".
async function fixWikiLinks() {
  const files = ['articles/pitchfork.md', 'news/news-2006.md', 'news/news.md', 'news/news-2007.md',
    'news/news-2008.md', 'reviews/reviews.md'];
  for (const f of files) {
    let t = await readFile(f, 'utf8');
    t = t.replace(/\((https?:\/\/[^\s)]+) ([^)]+?)\s*\)/g, '[$2]($1)');
    t = t.replace(/\(\(([^|)]+\|)?([^)]+)\)\)/g, '$2');
    await writeFile(f, t);
  }
}

// ---------------------------------------------------------------- tablature

const TAB_ALBUMS = {
  'american-water-guitar-chords': 'american-water',
  'bright-flight-guitar-chords': 'bright-flight',
  'lookout-mountain-lookout-sea-guitar-chords': 'lookout-mountain-lookout-sea',
  'starlite-walker-guitar-chords': 'starlite-walker',
  'tanglewood-numbers-guitar-chords': 'tanglewood-numbers',
  'the-natural-bridge-guitar-chords': 'the-natural-bridge',
};

async function migrateTabs() {
  for (const [slug, album] of Object.entries(TAB_ALBUMS)) {
    const t = await readDoc(`tablature/${slug}.md`);
    let body = t.body
      // "CChorus:", "EChorus:", ")Chorus:", "(G)2nd Part:" -> new paragraph.
      .replace(/([^\s])(Chorus|Verse|Bridge|Intro|Outro|\d(?:st|nd|rd|th) Part)\s*:/g, '$1\n\n$2:')
      .replace(/^(Chorus|Verse|Bridge|Intro|Outro) +:/gm, '$1:');
    await writeDoc(t.file, { title: t.data.title, album, category: 'tablature' }, body);
  }
  // Headings that didn't match the track titles.
  await replaceIn('tablature/american-water-guitar-chords.md', "## Honk If You're Lonely Tonight", "## Honk If You're Lonely");
  await replaceIn('tablature/tanglewood-numbers-guitar-chords.md', '## How Can I Love You...', "## How Can I Love You If You Won't Lie Down");
  await replaceIn('tablature/the-natural-bridge-guitar-chords.md', '## Albermarle Station', '## Albemarle Station');
}

// ---------------------------------------------------------------- drawings

const DRAWING_TITLES = {
  'andy-william-kyle-doug.gif': 'Andy William Kyle Doug',
  'blue-christmas.gif': 'Blue Christmas',
  'comptroller.jpg': 'Comptroller',
  'double-punk-in-a-box.gif': 'Double Punk-in-a-Box',
  'entries-for-illumination.gif': 'Entries for Illumination',
  'first-and-last.gif': 'First and Last',
  'ghost-towns.gif': 'Ghost Towns',
  'la-diary.gif': 'LA Diary',
  'national-design-awards-1939.gif': 'National Design Awards 1939',
  'nazareth.jpg': 'Nazareth',
  'nuclear-peach.jpg': 'Nuclear Peach',
  'oklahoma.gif': 'Oklahoma',
  'read-this-book.gif': 'Read This Book',
  'sice.gif': 'SICE',
  'silver-jews-man.jpg': 'Silver Jews Man',
  'silver-jews-tshirt.gif': 'Silver Jews T-shirt',
  'superjoo.jpg': 'Superjoo',
  'the-wounded-skyscraper.gif': 'The Wounded Skyscraper',
  'tower-catalogue.gif': 'Tower Catalogue',
  'trust.gif': 'Trust',
};

async function migrateDrawings() {
  await writeDoc('drawings/index.md', {
    title: 'Drawings', category: 'drawings',
    featured: 'the-wounded-skyscraper.gif',
    drawings: Object.entries(DRAWING_TITLES).map(([file, title]) => ({ file, title })),
  }, '');
}

// ---------------------------------------------------------------- books

async function migrateBooks() {
  const aa = await readDoc('bibliography/actual-air.md');
  await writeDoc(aa.file, {
    title: 'Actual Air', category: 'bibliography', kind: 'Poems', cover: 'actual-air.jpg',
    isbn: '1-890447-04-8', publisher: 'Open City Books', year: 1999,
    description: 'First paperback edition published in 1999 by Open City Books. Hardcover edition published in 2003 by Drag City, limited to 500 copies.',
  }, aa.body.replace(/^!\[.*\n+/m, '').replace(/^ISBN:.*\n+/m, '').replace(/^First paperback.*\n+/m, '').replace(/^Hardcover edition.*\n+/m, ''));

  const pf = await readDoc('bibliography/the-portable-february.md');
  await writeDoc(pf.file, {
    title: 'The Portable February', category: 'bibliography', kind: 'Drawings', cover: 'the-portable-february.jpg',
    isbn: '0982048017', publisher: 'Drag City', year: 2009,
    description: "A collection of David Berman's cartoons, published in hardcover by Drag City in June 2009.",
  }, pf.body.replace(/^!\[.*\n+/m, ''));

  await writeDoc('bibliography/index.md', { title: 'Books', category: 'bibliography' }, '');
  await writeDoc('poems/index.md', { title: 'Poems', redirect: '/bibliography/' }, '');

  // Duplicates of writing/ and poems/ with no front matter; never published as pages.
  for (const f of ['clip-on-tie', 'confederate-states', 'nervous-ashers', 'the-summer-before']) {
    await unlink(`bibliography/${f}.md`);
  }

  const sources = {
    'poems/self-portrait-at-28.md': { name: 'Actual Air' },
    'poems/confederate-states-of-america-department-of-state-montgomery18b.md': { name: 'Flygirl #8' },
    'writing/alternative-reason-for-songs-rejection.md': { name: 'The Tennessean, 28 June 2002' },
  };
  for (const [file, source] of Object.entries(sources)) {
    const doc = await readDoc(file);
    doc.data.source = source;
    doc.data.author = { name: 'David Berman' };
    await writeDoc(file, doc.data, doc.body);
  }
}

// ---------------------------------------------------------------- misc

async function replaceIn(file, from, to) {
  const t = await readFile(file, 'utf8');
  if (!t.includes(from)) throw new Error(`${file}: "${from}" not found`);
  await writeFile(file, t.replace(from, to));
}

async function main() {
  await migrateRecords();
  await migrateSongs();
  await migrateGigs();
  await migrateArticles();
  await fixWikiLinks();
  await migrateTabs();
  await migrateDrawings();
  await migrateBooks();
  console.log('Done. Review with git diff.');
}

await main();
