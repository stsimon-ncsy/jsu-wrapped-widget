# Wrapped: start here

What exists, where it runs, and how to change it. Last checked December 30, 2026.

## The short version

- **The live Wrapped is the 2026 version.** Its public address is `https://ncsy.org/wrapped2026/`.
- **Its code is in this repo**, `stsimon-ncsy/jsu-wrapped-widget`, on the `main` branch.
- Pushing to `main` publishes to the live site in about 10 minutes. There is no separate release step.

## Where each part runs

| Part | Where | What it holds |
|---|---|---|
| ncsy.org (WordPress, Brizy) | `/wrapped2026/` | The page shell, the search and share details, Tag Manager. It loads everything else. `/wrapped/` redirects here and keeps the rest of the link. |
| GitHub Pages | `https://stsimon-ncsy.github.io/jsu-wrapped-widget/` | The story, the builder, the numbers, the logos, the share pages, and the earlier player. If Pages is down, the Wrapped is down. |
| Cloudflare | The Worker, database and photo store in [`edit-service/`](../edit-service/README.md) | Staff edits, photos, custom Wrappeds, approvals and approval emails. If it is down, stories play with our own numbers, and custom links do not open. |
| Google Tag Manager and GA4 | See [`analytics-gtm-setup.md`](../analytics-gtm-setup.md) | Visits and card views. |

The Cloudflare service runs in a staff member's own account for now. The plan is to move it to a business account.
The steps are in the service README.

## Links

| Opens | Link |
|---|---|
| National | `https://ncsy.org/wrapped2026/` |
| A chapter | `?chapter=baltimore` |
| A region | `?scope=region&region=west-coast` |
| A custom Wrapped, once approved | `?custom=<slug>` |
| The builder | `?builder=1`, or with a chapter or region: `?builder=1&chapter=baltimore` |
| The earlier player | `?classic=1`, with any of the older options |
| The Data and Systems year in review, for staff | `?team=data` (not linked from the story). `?team=data&play=1` starts it playing by itself |

- `beta=1` in older links is ignored, so those links still work.
- A chapter, region, program or teen link with no 2026 match opens the national story.
- `analytics=0` turns tracking off. Use it when testing.
- `https://ncsy.org/ncsy-wrapped/`, used in some older docs and posts, gives a "not found" page. It needs a WordPress redirect to `/wrapped2026/` that keeps everything after the `?`.

## Every version

| Version | Where | Status |
|---|---|---|
| **2026 story and builder** | This repo: `wrapped-2026/`, built into `wrapped-2026.html` | **Live. Change this one.** |
| Earlier player | This repo: `jsu-wrapped.js`, `jsu-wrapped.css`, `sample-*.json`, `wrapped-config-2026.json` | Kept behind `?classic=1`. `jsu-wrapped.js` also puts the 2026 version on the page, so it is still needed. |
| Earlier builder | This repo: `builder.html`, `wrapped-builder.js` | Edits the earlier player only. Not used by the 2026 version. |
| 2025-2026 single-page player | Repo `stsimon-ncsy/wrapped-ncsy-jsu`: `jsu-wrapped.html` | The first version. Still opens at `https://stsimon-ncsy.github.io/wrapped-ncsy-jsu/jsu-wrapped.html`. Not linked to anything live. |

Branches here: `wrapped-2026-beta` is fully merged into `main`. `codex-revert-brizy-snippet-layer` is an unmerged June 2026
experiment with the WordPress snippet.

Most other files in `docs/` were written for the earlier player.

## The 2026 files

| File | What it is |
|---|---|
| `wrapped-2026/template.html` | The story and the builder. **Edit this, not `wrapped-2026.html`.** |
| `wrapped-2026/data.json` | The numbers: national, regions and chapters |
| `wrapped-2026/edits.js` | What staff can edit, the limits, and how chapters are combined. The page and the Cloudflare service share it. |
| `wrapped-2026/map.json` | State and province outlines for the map screen. Made by `make-map.mjs` from Natural Earth (public domain). |
| `wrapped-2026/settings.json` | The address of the Cloudflare service |
| `wrapped-2026/art/` | Optional artwork from Marketing |
| `build-wrapped-2026.js` | Puts all of these into `wrapped-2026.html` |
| `edit-service/` | The Cloudflare service |
| `data-team-2026.html` | The Data and Systems year in review ("Somebody typed that"), opened with `?team=data`. A finished single file with its numbers written in. Edit it directly; the build does not touch it. |

## Publish a change

1. Edit the files above, then run `node build-wrapped-2026.js`.
2. If you changed `jsu-wrapped.js` or `jsu-wrapped.css`, also run `node sync-wordpress-inline.js`.
3. Commit, then run `node check-production.js`. On Windows, use a clone with LF line endings (`git clone -c core.autocrlf=false`), or it fails on line endings.
4. If you changed `data.json`, `edits.js` or the service, run its test and deploy it **before** pushing. See the service README.
5. Push to `main`, wait about 10 minutes, and open the live links.

## Custom and combined Wrappeds

In the builder, choose Custom and give it a name. Then either type in numbers or tick two or more chapters to add them up.
It is a draft in that browser until it is sent and approved. Then its link works.

- Combined totals are simple sums. A teen who took part in two of the chapters counts in both.
- The biggest event is the largest one among the chapters, and the "connected more than once" rate is weighted by teens.
- "Show each chapter in the story" adds or removes the screen with a circle for each chapter.
- The logo on the status image can be NCSY, JSU or both. Like the other image changes, it is not saved.

## Saving one screen

Every screen except the last one (and the guess, until it is made) has a Save button that turns it into a 1080 by 1920 picture for a
WhatsApp or Instagram status. The buttons are left out, and the logo, the name and ncsy.org/wrapped2026 are added. Phones open the share
sheet, computers download a file. `screenImage()` in `template.html` redraws the screen on a canvas, so new kinds of content on a screen
(anything that is not text, a filled box, a light or the photo) must be added there too. Some in-app browsers, such as the one inside
Instagram, block both sharing and downloads. There, people have to open the page in their usual browser first.

## Sharing every screen at once

The last screen has a "Share all screens" button. It opens a panel, makes a picture of every screen (plus the summary image) and lets
people untick any they don't want. Hidden screens are left out. The second tap opens the phone's share sheet, because phones only allow
that straight after a tap. Chrome refuses more than 10 files at a time, so longer stories go in two parts on Android. Computers download
one zip file. Where sharing is blocked, people can press and hold a picture to save it. The code is `shareAll()` in `template.html`.

## Get involved

The last screen has a "Get involved" button. It is the main action there: gold, full width and first. The share buttons stay quieter below it, and turn white only if staff switch "Get involved" off. On ncsy.org it opens Gravity Form #255 over the story, so nobody leaves the page, with the
contact and Donate links under it. The form sits hidden in the WordPress page (`#jsuw-wrapped-interest`) and `installStoryForm()` in
`jsu-wrapped.js` opens it. The chapter field is filled in from the story. Fields with the CSS class `wrapped-story`, `wrapped-region` or
`wrapped-link` in Gravity Forms are filled in too. Edit the questions, notifications and entries in WordPress under Forms. New
entries are emailed to the Data and Systems director. The choices are checkboxes drawn as buttons. The field marked "June 2026 version" only
keeps old answers and is not shown. The panel is laid out to fit a phone without scrolling, so check
a small one (375 by 553) before adding a question, and keep choice names short enough for half the width. Where there is
no form (the story opened directly from GitHub, or the form removed from the page), a small panel with just the links opens instead. Regions and
chapters go to their region's own site (`SITES` in `template.html`), and the national story goes to the NCSY and JSU contact pages. Atlanta,
NY JSU and NJ JSU use their jsu.org sites. Connecticut and upstate New York chapters sit under NJ JSU in our data but use the Tri-State
site. JSU stories, and any that contact a jsu.org site, donate at jsu.org/donate. The rest use ncsy.org/donate. If a region's site moves,
change it in `SITES`. Staff can reword the button, untick it, add a
short line under the form's heading and use their own Donate link (only pages on ncsy.org or jsu.org sites, checked by `donateLink()` in
`edits.js`) on the last screen of the builder. There, the button opens the real form with sending switched off. It is never on the shared pictures.

## Hiding a screen

Every screen in the builder except the opening and the last one has a "Show this screen in the story" box. Untick it and the screen
stays in the builder, marked as hidden, but is skipped in the story. Like other edits, it goes through approval.

## Where the numbers come from

The numbers cover January 1 to December 27, 2026, from the NCSY database. They do not update by themselves.

- **Teens** are those marked Jewish, matching the standard reach queries.
- **Events** include every recorded touchpoint, such as calls and second engagements, but only if at least one counted teen has attendance entered. Alumni events are left out.
- **Active each month** (`active`) counts a teen in every month they came, so it adds up to more than the teen total. **First connections** (`months`) counts each teen once, in the first month we saw them that year. That makes January look big, because everyone active in January lands there. Neither is a KPI.
- **December's active count** includes many year-end texting and outreach records. Leaving out texting, calls, recruitment and "reach" records, it is about 17,900 teens instead of 22,300, just under October.
- **The map** (`map`) covers US states and Canadian provinces, for the national and region stories. It uses the state of the teen's school, or the home state if the school has none. 92% of teens could be placed. Places with fewer than 5 teens are left out. Israel and Chile are drawn in the open water on the national map, not to scale, using their own region records. Argentina and Mexico are active regions with no teens in our numbers, so the national story names them and counts them (16 regions, 6 countries with the US and Canada) but never gives them a number. They are listed in `ALSO` in the template, and drop off that list by themselves once they have a record in `data.json`. Tapping a place shows its teens, events (`mapEvents`) and moments of connection (`mapVisits`). These follow the teens, not where the event was held: an event counts once in every state it drew teens from, so state events add up to more than the total. Lights are scattered inside each state and do not mark schools or homes.
- **Chapter and region** are where the *event* was filed, not where the teen lives. Summer programs and PresCon follow the teen's home chapter.
- **Schools by type** (`schoolKinds`: public and private, day, community) follow the school type on each teen's record. The first group is labeled "public and private schools" because it also holds private schools that aren't Jewish. 267 of the 2,038 schools have no type, so they are shared out in the same proportions as the rest. The screen is left out where most schools have no type.
- **Grades** (`grades`: grade 8 and under, 9, 10, 11, 12, graduated) use the current school year. About one in four teens has no grade on file, so the screen shows only shares of the high schoolers whose grade we know. It needs 20 of them, and a grade for at least half the teens.
- **Food** (`food`) counts events with that food in the name, so it misses anything served but not named. "Lattes" is the Latte & Learn count. The screen needs three items with at least two events each.
- **The three highlights screen was removed** on December 30, 2026, because the picks looked random.
- Greater New Haven is in the data only so it can be combined. `small: true` keeps it out of the chapter list.

**Known gap: there is no refresh script.** The five queries (`wrapped-2026.sql`, `wrapped-2026-shabbat.sql`, `wrapped-2026-active-map.sql`, `wrapped-2026-state-numbers.sql`, `wrapped-2026-schools-grades-food.sql`) are not in this public repo.
They are on the maintainer's computer, in the `prototype` folder of `wrapped-ncsy-jsu`, with the last results. The results were turned into
`data.json` with one-off scripts. The build does check that every record adds up.

### Connecticut

- Stamford, Greater Hartford, Greater New Haven and Westport are all in the NJ JSU region, and so are all 2026 events filed under the first three.
- 446 Connecticut teens took part in something in 2026. 392 of them were at a Connecticut chapter's event. The other 54 were only at regional, national or other chapters' events, which count there and not in Connecticut. 36 Connecticut teens were at Tri-State events filed under no chapter.
- 5 teens were at both Stamford and Greater Hartford events, so the combined total of 399 counts them twice.
- Many Connecticut events have no attendance entered, so they are not counted: 24 of 28 in Greater New Haven, 35 of 87 in Stamford, and 17 of 64 in Greater Hartford.

## The Data and Systems year in review

`data-team-2026.html` is a separate staff piece from NCSY Data and Systems about the work behind the numbers: attendance entry, Iceburg
reports and product requests. It opens at `https://ncsy.org/wrapped2026/?team=data`, in the same frame as the story, and directly at
`https://stsimon-ncsy.github.io/jsu-wrapped-widget/data-team-2026.html`. Nothing links to it, and it asks search engines not to list it,
but this repo is public, so anyone who finds the address can open it. It holds only totals, plus the names of the Data and Systems team
and the people it thanks.

- The opening screen reuses the national numbers from `data.json` (56,395 teens, 16 regions with Argentina and Mexico). Change both if those numbers change.
- Play turns the screens by itself and stops on the last one. It starts at double speed (about two and a half minutes); the `2×` button beside it goes to `ADD mode` (4×, under a minute and a half), then normal speed (over four minutes). The two story screens near the end run at a share of that speed so their captions can be read (`EASY`). `PLAY` in the page's script holds the seconds each screen gets at normal speed; give a new screen an entry there. Touching anything pauses it. The typing and guessing games play themselves if nobody does.
- The button on the last screen opens the Data and Systems strategic vision, which needs an organization sign-in. Keep it that way: this page is public. The small link under it opens the builder.
- Its numbers come from the queries in the maintainer's `prototype/data-entry-queries` folder (not in this repo) and from Asana.
- One set of 5,640 lights (`#world`, one per ten teens) is drawn above every screen and flies from one picture to the next. Each screen's picture is an entry in `SC` in the page's script: a list of times and shapes. `fill()` turns any canvas drawing into lights.
- The finale (56,395 lights, one per teen) has its own drawing code. The lights hand over to it and pick up again after. Tapping its flame zooms in to names: random picks from a written-in list of common first names, not records.
- The journey (`#journey`, between the finale and the thank-you) tells two stories at once, in about 16 seconds. Large: Jacob and his advisor, from pizza to a latte, Havdalah, a call from Israel and his wedding, until Jacob buys the latte for a new teen and half his flame crosses the table. Jacob is always green, his advisor always purple. Small, underneath: the data that kept up with him. At the end the data's lights rise into the picture. Each stop is one entry in `JS` (the large picture) and one in `JW` (the small one); `c` in `JS` says which words in the section's HTML go with it. A tap moves on. Jacob and the chart are made up, not records.
- Only the screen being looked at animates. Some screens keep moving while they are open (the clock, dreidel, gears, iceberg, heart, finale and journey); the others stop once they settle.
- With reduced motion on, every screen shows its finished picture. Without WebGL, the lights are drawn on a plain canvas.
