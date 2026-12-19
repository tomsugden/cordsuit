# Content changes for the static site build

Every content file edited while replacing Jekyll with `build.js`, and why. Most of the edits came from `scripts/migrate.js`, a one-off script that moved metadata into front matter. The rest were made by hand afterwards and are marked *(by hand)*. `node scripts/check.js` validates the result.

Files rewritten by the script have their front matter re-serialised, so quoting and key order changed, and unused `layout:` keys were dropped from records, gigs and tabs.

## discography/

- **All 11 record pages** (`american-water`, `bright-flight`, `dime-map-of-the-reef`, `hot-as-hell-live-1993`, `lookout-mountain-lookout-sea`, `silver-jews-and-nico`, `starlite-walker`, `tanglewood-numbers`, `tennessee`, `the-arizona-record`, `the-natural-bridge`): added `type`, `order`, `year`, `released`, `label`, `formats`, `catalogue`, `cover`, `tracks` (title plus song slug when a song page exists) and `credits` (role → names) to front matter.
  - The cover image line, `## Tracklisting` and `## Credits` were removed from the body because they are now front matter.
  - The Arizona Record is `type: EP`, as the design asks.
  - The Bright Flight credits spell "William Tyler" and "Cassie Marrett". The source had "William Tylor" and "Cassie Marret".
  - The Starlite Walker credits fix "Auxilliary" to "Auxiliary" and drop the wiki `!` in "Davis !McCain".
- `hot-as-hell-live-1993.md`: the source said "on Seanote (DC28)". DC28 is The Arizona Record's catalogue number, so it now reads "on Sea Note" with no catalogue number.
- `dime-map-of-the-reef.md`: "Released in 1993" changed to 1992 to match the discography table.
- `index.md`: now holds the compilation appearances and the Send in the Clouds single (no page) as front matter, taken from `discography.md`.
- `discography.md`: replaced by `redirect: /discography/`. Its tables moved into the record pages and `index.md`. The old URL still works.
- *(by hand)* Cover images: nine low-resolution covers were replaced with larger scans from the Cover Art Archive (coverartarchive.org, through MusicBrainz), shrunk to at most 1000px. They are `american-water.jpg` (1998 US CD, which keeps the original blue sky), `bright-flight.jpg`, `hot-as-hell-live-1993.jpg`, `lookout-mountain-lookout-sea.jpg` (was `.png`, so `cover:` in `lookout-mountain-lookout-sea.md` changed), `starlite-walker.jpg`, `tanglewood-numbers.jpg`, `tennessee.jpg`, `the-arizona-record.jpg` and `the-natural-bridge.jpg`. `dime-map-of-the-reef.jpg` and `silver-jews-and-nico.jpg` were kept because no larger version was found.
- *(by hand)* `index.md`: added `cover: send-in-the-clouds.jpg` to the Send in the Clouds single, with a new image from the Cover Art Archive.

## songs/

- `random-rules.md`: added the `covers:` list (Dean & Britta, First Aid Kit, Kevin Morby & William Tyler).
- `smith-and-jones-forever.md`: title `Smith &amp; Jones Forever` changed to `Smith & Jones Forever`.
- *(by hand)* Verse breaks restored in 26 songs. The wiki export kept line breaks but joined each verse to the next, either with a space (`hands shake. I know you like…`) or with none (`slow educationAnd`). A sentence break inside a line was taken as a lost verse break unless the line really holds two sentences (for example "Send in the clouds. Bring down the rain."). Files: `aloysius-bluegrass-drummer`, `buckingham-rabbit`, `dallas`, `friday-night-fever`, `honk-if-youre-lonely`, `inside-the-golden-days-of-missing-you`, `khole`, `like-like-the-the-the-death`, `long-long-gone`, `new-orleans`, `open-field`, `party-barge`, `people`, `pet-politics`, `pretty-eyes`, `punks-in-the-beerlight`, `random-rules`, `send-in-the-clouds`, `slow-education`, `smith-and-jones-forever`, `strange-victory-strange-defeat`, `tennessee`, `the-wild-kindness`, `tide-to-the-oceans`, `walnut-falcon-live-1990`, `we-are-real`.
  - `honk-if-youre-lonely.md`, `smith-and-jones-forever.md`: the choruses used `:` as a line break (`Chorus::Honk if you're lonely tonight:If you need…`). Split into lines.
  - Copyright lines in `honk-if-youre-lonely`, `khole`, `the-farmers-hotel`, `the-poor-the-fair-and-the-good` were run into the last line and split after "© D.C."; rejoined as "© D.C. Berman…" on their own line.
  - Closing quotes moved back where the export had put them after a space, in these and other songs (`the-country-diary-of-a-subway-conductor`, `san-francisco-bc`, `sometimes-a-pony-gets-depressed`).
  - Left as they are: `federal-dust` ("I know you're blue; They don't…"), `panamerican-blues`, `the-country-diary-of-a-subway-conductor` (prose-like lines), `candy-jail`.

## gigs/

- **All 26 dated gigs**:
  - `date` is now `YYYY-MM-DD`, taken from the filename. It was free text like "10th March 2006".
  - Added `tour` (the tour leg).
  - Setlist and encore entries now use the exact song titles: underscores removed, aliases such as "Smith and Jones" → "Smith & Jones Forever" and "Getting Back Into You" → "I'm Getting Back Into Getting Back Into You", typos such as "Somtimes", "bearlight". Covers are written "Title (Artist)".
  - A stray `unknown` entry was removed.
- `2006-06-23-rockin-umbertide-festival-italy.md`: "Ubertide Italy" changed to "Umbertide, Italy".
- `2006-06-26-pocket-club-barcelona-spain.md`: "Bercelona" changed to "Barcelona".
- `2006-04-15-high-noon-saloon-madison.md`: was empty. Venue, location and date filled in from the filename. No setlist.
- `template.md`: deleted. It was an empty template, not a gig.
- `tours.md`: the two date lists (2008 dates and a 2006 wiki table) moved into a `tours:` front matter list. The body was emptied.
- *(by hand)* `tours.md`: deleted once every date in it had its own gig page (below). The gigs index no longer shows a "Tour dates" sidebar.
- `index.md`: dropped the Jekyll layout.
- *(by hand)* All US and UK locations now use "City, ST" with a comma.
- *(by hand)* `2006-03-12-grey-eagle-tavern-and-music-hall.md`: venue `&amp;` changed to `&`.
- *(by hand)* 11 gigs gained a `videos:` list of fan recordings on YouTube (`id`, `title`, `by`, `length`, optional `note` and `embed: false`): 40 Watt, The Earl, Grey Eagle, Satellite Ballroom, Webster Hall (18 Mar), Starlight Ballroom, Ottobar, Blind Pig, Bluebird, Scala (24 Apr) and Mofo Fest. Each was matched by its title and description.
- *(by hand)* 53 new gig pages: the 13 Summer 2006 and 38 Autumn 2008 dates from `tours.md`, plus two shows found only on YouTube (Crystal Ballroom, Portland, 2006-09-08; Maxwell's, Hoboken, 2008-09-08). Venue and city are split, and some names tidied: "Borlange" → "Borlänge", "Middle East Boston" → "Middle East, Cambridge, MA" (where the club is), "Trash Pop w/ Quart Fest" → "Trash Pop, Quart Festival". Only Cat's Cradle 2008 has a setlist, from the taper's notes on its recording. About 20 have `videos:`.
- *(by hand)* 18 new gig pages for "UK, Ireland and Europe, May 2008", from the tour list Drowned in Sound and Gigwise published on 13 March 2008 (London at ULU, where it moved from the indigO2). Each page cites the announcement as its source. The ATP page uses 16 May, the festival's first day, because the day of the set is not known.
- *(by hand)* Two more pages with setlists from setlist.fm: Mezzanine, San Francisco (2006-09-10, with a fan clip) and Richard's on Richards, Vancouver (2008-10-01).
- *(by hand)* Setlists from setlist.fm added to 17 gigs that had none: Exit/In, Metro, Wonder Ballroom, The Casbah, Hailey's, Emo's, Walter's on Washington, Variety Playhouse, Horizon Records / Bohemian Cafe, Black Cat, Music Hall of Williamsburg, Middle East (2008), Lee's Palace, Crystal Ballroom, Pocket Club (Barcelona), Scala (24 Apr 2006) and Green Man. setlist.fm setlists marked incomplete, or with three songs or fewer, were not used. The "Setlist unknown." line was removed from Scala and Pocket Club.
- *(by hand)* `2006-03-18-webster-hall-new-york.md`: setlist reordered to match setlist.fm and the timestamps of the full-show recording on YouTube.
- *(by hand)* `2008-09-11-cats-cradle-carrboro.md`: last three songs marked as the encore, as on setlist.fm.
- *(by hand)* `2006-03-17-webster-hall-new-york.md`: setlist replaced with setlist.fm's (adds "Inside the Golden Days of Missing You" as song 2; Punks, Pony and There is a Place are the encore). Source set to setlist.fm.
- *(by hand)* `2006-03-12-grey-eagle-tavern-and-music-hall.md`: removed "I'm Getting Back Into Getting Back Into You" and "The Poor, The Fair and The Good", which are not in the full-show video or on setlist.fm.
- *(by hand)* Green Man 2006 moved from "Powys, Wales" to "Crickhowell, UK" (Glanusk Park), as on setlist.fm and the BBC broadcast recording. File renamed to `2006-08-19-green-man-festival-crickhowell.md`.
- *(by hand)* All Tomorrow's Parties 2008 dated 18 May from setlist.fm (was the 16 May placeholder). File renamed to `2008-05-18-all-tomorrows-parties-minehead.md`.
- *(by hand)* `2006-06-26-pocket-club-barcelona-spain.md`: notes that setlist.fm gives the venue as Sala Apolo.
- *(by hand)* Six more shows from setlist.fm: The End, Nashville (2006-03-06, the warm-up show the 40 Watt review mentions), Showbox, Seattle (2006-09-07), Webster Hall (2006-12-30), The Fillmore, San Francisco (2008-09-25), WOW Hall, Eugene (2008-09-29) and the final show at Cumberland Caverns, McMinnville (2009-01-31, with setlist and four clips). New legs "New York, December 2006" and "Final show, January 2009".
- *(by hand)* New tour legs: "Europe, Israel and US, July–August 2006" (Manchester moved here from "Later in 2006"), "US West Coast, September 2006" (Fonda Theatre moved here), "North America, August–October 2008". "Later in 2006" no longer exists.
- *(by hand)* Locations given a region: Manchester, Edinburgh, Glasgow → ", UK"; Los Angeles → ", CA".
- *(by hand)* `2006-03-19-middle-east-club-massachusetts.md` and `2006-04-27-the-bongo-club-edinburgh.md` gained a `videos:` clip each.

## articles/

- **All 43 articles**:
  - Added `sort_date` (YYYY, YYYY-MM or YYYY-MM-DD) parsed from the free-text `date`, for sorting. The displayed date is unchanged.
  - Added `songs:` and `records:` lists of what each article mentions. These were found by title search, with short or common titles only counted in quotes or italics. They can be edited by hand.
  - Author "Unknown" or "Unknwon" removed.
- `cool-beans-interview.md`: date "Septempber" changed to "September".
- `provincializm.md`: source "Provincilizm 11 &amp; 12" changed to "Provincializm 11 & 12".
- `pitchfork.md`: old wiki link syntax `(http://url text)` changed to markdown links.
- *(by hand)* Ten articles had source name "Unknown". It was removed: `berman-untangles-new-silver-jews-album`, `david-berman-and-stephen-malkmus-interview`, `french-interview`, `gaining-on-the-green-man-a-road-odyssey-in-four-acts`, `indie-workshop`, `such-nice-boys`, `the-late-great-silver-jews`, `the-pavement-connection`, `track-marks`, `window-swimming`.
- *(by hand)* `cool-beans-interview.md`, `take-the-lo-road.md`: source names "Cool Beans! #4" and "Option Magazine #59" are now quoted. Unquoted, YAML read `#4` and `#59` as comments, and Jekyll had the same problem.
- *(by hand)* Speaker labels made consistent, so every David Berman turn shows as DCB:
  - `the-aquarium-drunkard.md`: "Berman:", "David Berman:", "Aquarium Drunkard:" and "Drunkard:" changed to `DB:` and `AD:`. Line breaks in the source had split "-Aquarium Drunkard" and "David Berman:" across paragraphs, and a stray "David" was left at the end of a question. Also rejoined a paragraph split mid-sentence ("Releasing that seemed…").
  - `from-a-texaco-sign.md`: "PopMatters:" and "Berman:" changed to `PM:` and `DB:`, and a stray "David" removed from the end of a question.
  - `village-voice.md`: "David Berman:" and "Cassie Berman:" changed to `David:` and `Cassie:`, matching the rest of the interview.
  - `coke-machine-glow.md`: the first question and answer were run together on one line, with the answer labelled "Dave Berman (DB):". Split into a `CMG:` question and a `DB:` answer. A stray "-" after the introduction was removed.
- *(by hand)* `cross-your-palms-with-silver-jews.md`: the wiki export had moved closing quote marks after the following space (`him. "If`), losing the paragraph breaks there, and had added breaks inside quotes. Quotes and paragraphs restored. A bare URL to `superjoo.jpg` on the old weeblackskelf.co.uk site, run into the text, was removed.
- *(by hand)* Quote marks and paragraphs damaged by the wiki export, fixed with a one-off script and checked by hand. The export moved closing quotes after the following space (`said. "If` for `said."`), and where it had joined two paragraphs the closing quote ran into the next word. Closing quotes were moved back, and a paragraph break was restored wherever one ran into the next word. Paragraphs with an odd number of quote marks were left alone or fixed by hand. Files:
  - articles: `a-limited-edition-of-one`, `a-new-shine`, `a-surprise-in-itself`, `air-americana`, `berman-untangles-new-silver-jews-album`, `coke-machine-glow`, `cool-beans-interview`, `david-berman-and-stephen-malkmus-interview`, `dont-fall-for-the-traps-of-the-man-who-was-never-born`, `french-interview`, `frequency-magazine`, `from-a-texaco-sign`, `gaining-on-the-green-man-a-road-odyssey-in-four-acts`, `get-in-the-van`, `meet-the-silver-jews`, `not-mad-about-you`, `opscene`, `past-the-blues`, `pinky-poo-no2`, `pitchfork`, `poetic-contradictions-with-actual-air`, `rebelious-jukebox`, `silver-jews-make-splash-with-american-water`, `subspace-is-colder`, `the-late-great-silver-jews`, `the-pavement-connection`, `window-swimming`
  - `writing/clipon-tie.md`, `writing/nervous-ashers.md`, `writing/the-summer-before-the-night-ecstasy-became-illegal-in-the-state-of-texas.md`, `poems/self-portrait-at-28.md`: spacing only; line breaks unchanged.
  - `reviews/bright-flight-reviews.md`, `reviews/lookout-mountain-lookout-sea-reviews.md`, `reviews/reviews.md`, `news/news-2003-and-before.md`, `news/news-2006.md`
  - `pinky-poo-no2.md`: the wiki line break `//` after each French question became a paragraph break.
- *(by hand)* `poetic-groans-and-musical-apprehensions.md`: the whole interview had been run into one paragraph. Split back into questions (in quotes, as in the rest of the piece) and answers, with its section titles ("The Inaudible Groove", "Inside American Water", "Vicious Idiocy", "What's In a Word?", "Poetry vs. Music", "The Anti-Message Era") as headings. Added a missing closing quote after "put it into practice." The introduction is still one long paragraph because there is nothing to show where its breaks were.

## tablature/

- **All 6 album files**: added `album:` (record slug).
  - Run-together lines split before section labels: `CChorus:`, `EChorus:`, `)Chorus:`, `(G)2nd Part:`.
  - `Verse :` changed to `Verse:`.
- `american-water-guitar-chords.md`: heading "Honk If You're Lonely Tonight" changed to "Honk If You're Lonely".
- `tanglewood-numbers-guitar-chords.md`: heading "How Can I Love You..." changed to the full title.
- `the-natural-bridge-guitar-chords.md`: heading "Albermarle Station" changed to "Albemarle Station".
- *(by hand)* `lookout-mountain-lookout-sea-guitar-chords.md`: `// Title //` song markers changed to `##` headings.
- *(by hand)* `starlite-walker-guitar-chords.md`, `the-natural-bridge-guitar-chords.md`: runs of tab lines (`e|---`) wrapped in `<pre>` so the spacing survives.
- *(by hand)* `the-natural-bridge-guitar-chords.md`, `starlite-walker-guitar-chords.md`: every tab block rebuilt from the original wiki export (`_data/tablature.json`, in git history). The first Jekyll conversion had put each side-by-side diagram on its own line, so the string lines were interleaved (four `e|` lines, then four `B|` lines…), and had shortened runs of dashes, which lost the timing. The notes run onto the last tab line ("chorus: D -> A -> G", "The rest is just patterns of barring…", "when changing between E and Emin…") now follow the tab as text.
- *(by hand)* `american-water-guitar-chords.md` (People, Blue Arrangements, We Are Real, Send in the Clouds) and `lookout-mountain-lookout-sea-guitar-chords.md` (both songs): rebuilt from the original wiki export. Chord names written above the lyrics had been run into the lyric lines and lost their spacing, and the tabs had shortened dashes. Lines were split by hand using the export's spacing, so each chord sits over the right word, and the sheets are now in `<pre>` blocks. Plain lyric lines that had run together (`could have beenwas my obsession`) were split, and stanza breaks added between verses. "first two versesthen" changed to "first two verses, then".
- *(by hand)* Tabs from Evan's [Slay Tracks: Pavement Guitar Tabs](https://sites.google.com/site/pavetabs/home/tabs/silver-jews) replace the earlier fan sketches for Federal Dust and Blue Arrangements (`american-water-guitar-chords.md`) and for The Moon is the Number 18, Advice to the Graduate and Living Waters (`starlite-walker-guitar-chords.md`). Introduction II, Tide to the Oceans and Pan-American Blues are new. Each section names its tuning and links to the source page. The Starlite Walker sections are now in track order.
- *(by hand)* `the-natural-bridge-guitar-chords.md`: replaced with georgeplith's album chord sheet (first posted on Ultimate Guitar), credited in each section with a link to the author's Ultimate Guitar profile. Each song's chord voicings are in front matter as `shapes`. Two parts of the earlier page are kept: the high voicings for Right to Remain Silent, and the DADABE version of The Frontier Index, shown beside the standard-tuning one.

## drawings/

- `index.md`: the image list moved to a front matter `drawings:` list with a `featured:` drawing.
  - Fixed the filename `clue-christmas.gif` → `blue-christmas.gif`.
  - Fixed `silver-jews-man.gif` → `.jpg`.
  - Fixed the title "Entried" → "Entries".
  - Added the unlisted `superjoo.jpg` and `the-wounded-skyscraper.gif`.
  - Removed `they-said-i-was-no-good.jpg`, which doesn't exist.

## bibliography/, poems/, writing/

- `bibliography/actual-air.md`, `bibliography/the-portable-february.md`: added `kind`, `cover`, `isbn`, `publisher`, `year` and `description`. The image, ISBN and edition lines were removed from the body.
- `bibliography/index.md`: removed the Liquid template. The books page is generated.
- `bibliography/clip-on-tie.md`, `confederate-states.md`, `nervous-ashers.md`, `the-summer-before.md`: deleted. They had no front matter, duplicated pages in `writing/` and `poems/`, and were never published as pages.
- `poems/index.md`: replaced by `redirect: /bibliography/`.
- `poems/self-portrait-at-28.md`, `poems/confederate-states-of-america-department-of-state-montgomery18b.md`, `writing/alternative-reason-for-songs-rejection.md`: added `author` and `source` (Actual Air, Flygirl #8, The Tennessean 28 June 2002), taken from `_data/bibliography.json` (since removed; see git history) and the text.
- *(by hand)* `writing/clipon-tie.md`: source "Baffler #6" quoted, for the YAML comment problem above.
- *(by hand)* `poems/self-portrait-at-28.md`: three stanza breaks restored (the lines ending them had lost their line-break spaces), and one line break mid-sentence. `poems/confederate-states-…-montgomery18b.md`: a closing quote moved back.

## news/, reviews/

- `news/news-2006.md`, `news-2007.md`, `news-2008.md`, `news/news.md`, `reviews/reviews.md`: old wiki links `(http://url text)` and `((Page))` changed to markdown links or plain text.
- *(by hand)* `news/news.md`: title "News" changed to "News 2009–2011", which is what it holds. The run-together "News Archives" line is now a linked list.
- *(by hand)* `news/news-2008.md`, `news/news.md`: URLs run into the surrounding text (`advance.http://www.gft.org.uk`, `here.http://www.bermanexposed.orgMy`) separated, so they become links.
- *(by hand)* External links broken by text run into the URL: `news/news-2005.md` (`dragcity.com:Big`, `dragcity.com:Hey`, `donewaiting.com:All`), `news/news-2003-and-before.md` (`infernalbridegroom.com:18th`), `news/news-2008.md` (`monorail_film_clubGFT`), `news/news.md` (`here:http`), `reviews/lookout-mountain-lookout-sea-reviews.md` (`archive.htmlThis`), `gigs/2006-03-19-middle-east-club-massachusetts.md` (`.jpgFrom`, `.html:There`, `.htm:As`). Separated so the links work.
- *(by hand)* `gigs/2006-03-22-ottobar-baltimore-md.md`: two YouTube links had lost the `=` in `?v=`. `articles/a-surprise-in-itself.md`: the same in an Amazon link.
- *(by hand)* Dead external links removed (checked December 2026; they can be found in git history). Where the link named a source, the name stays as plain text.
  - Pages gone, not found or not answering: pitchforkmedia.com, silverjews.net, nextbook.org, neumu.net, planbmag.com, triptychfestival.com, digital.timeout.co.il, benchappel.net, alternet.org, red-boldface, stereosanctity, bradleysalmanac (the MP3 page; its setlist image still works), infernalbridegroom.com, boswestblog.com, thunderdowncountry.com, soidisantra.typepad.com, 5redpandas.tumblr.com. Files: `news/news-2003-and-before.md`, `news/news-2004.md`, `news/news-2006.md`, `news/news.md`, `reviews/reviews.md`, `reviews/lookout-mountain-lookout-sea-reviews.md`, `discography/lookout-mountain-lookout-sea.md`, `gigs/2006-03-19-middle-east-club-massachusetts.md`, `gigs/2006-03-21-starlight-ballroom-philadelphia-pa.md`, `gigs/2006-03-22-ottobar-baltimore-md.md`, `gigs/2006-03-25-blind-pig-ann-arbor.md`, `articles/dont-fall-for-the-traps-of-the-man-who-was-never-born.md`, `articles/gaining-on-the-green-man-a-road-odyssey-in-four-acts.md`.
  - Domains now parked or pointing somewhere unrelated: believermag.com (to culture.org), bermanexposed.org (to bermanco.com), discollective.com, theredalert.com. Files: `news/news-2004.md`, `news/news.md`, `articles/get-in-the-van.md`, `articles/an-econversation-with-david-berman.md`.
  - Images gone: two umich.edu photos (`gigs/2006-03-25-blind-pig-ann-arbor.md`), a truncated f2s.com photo URL (`gigs/2006-04-28-tramway-theatre-glasgow.md`), a Flickr photo (`gigs/2006-03-19-middle-east-club-massachusetts.md`).
  - Sentences that only pointed to a removed link ("See … for more details", "Order from …", "Check it out at: …") were removed with it. In `news/news.md`, David Berman's own text is kept: his postscript and "You can read about him here:" now end with a note that the link (to an alternet.org article, and to bermanexposed.org) no longer works. His "DCB" sign-off, which had been run into the postscript, is on its own line.

## Home

- *(by hand)* `index.md`: `intro`, `featured_gig`, `founder` and `contributors` moved to front matter, so the home page and footer read them from there. Ryan Feeley, listed in the README, was added to the contributors.

## Not content, replaced

- `styles.css`: the Jekyll stylesheet was replaced by the new design.
- `_layouts/`, `_includes/`, `_config.yml`, `_scripts/`, `data/`, `_data/`: removed once the new build was live. They were the Jekyll templates and config, the wiki-to-Jekyll conversion script and the raw Tavi wiki JSON exports. Nothing reads them, and they remain in git history.
- `_site/`: no longer tracked by git. It was a stale old build. It is now build output and is in `.gitignore`.
