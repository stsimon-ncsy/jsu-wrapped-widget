# JSU/NCSY Wrapped Data Contract

This contract is for whoever exports, reviews, or customizes the static JSON that powers Wrapped. The public widget has no backend, so the data files must be valid before they are published.

Run this before committing data or config changes:

```bash
node validate-wrapped-data.js
node check-production.js
```

## Files

- `sample-wrapped-2026.json`: public chapter, region, program, and national story records.
- `wrapped-config-2026.json`: copy, metric, brand, CTA, variant, and custom-screen overrides.
- `sample-teen-wrapped-2026.json`: 30 made-up teens for the old teen version, which is not in use. Never put real teens here, even with shortened names: anyone can download this file. `validate-wrapped-data.js` fails if a record does not look made up.

Do not pass the full story JSON, config JSON, metrics object, or builder submission packet in a query string. Static JSON can stay on GitHub Pages or another public static host; Gravity Forms links should receive only short context fields such as `wrapped_scope`, `wrapped_slug`, `wrapped_name`, `wrapped_region`, `wrapped_year`, and `wrapped_url`.

## Public Story Records

Each chapter record should include:

- `chapter_slug`: stable URL slug, for example `baltimore`.
- `chapter_name`: display name.
- `region_name`: display region.
- `year_label`: display year, for example `2025-2026`.

Useful metrics include:

- `events_hosted`
- `unique_teens`
- `engagement_moments`
- `new_teens`
- `repeat_attendee_rate_label`
- `largest_event_name`
- `largest_event_attendance`
- `schools_represented`
- `learning_sessions`
- `shabbatons`
- `region_unique_teens`
- `region_schools_represented`
- `national_engagement_moments`

Optional values can be omitted. The renderer skips cards that need missing values, such as the biggest-event card when `largest_event_name` or `largest_event_attendance` is not present.

Use `brand_logo` only when a story should force a logo. Accepted values are `jsu`, `ncsy`, and `both`.

## Region And Program Stories

Standalone region, program, or national Wrapped stories are first-class records in `sample-wrapped-2026.json`.

Use:

- `scope_type`: `chapter`, `region`, `program`, or `national`.
- `scope_slug`: stable slug for the region, program, or national story.
- `scope_name`: display name for the region, program, or national story.

Do not fake a region, program, or national story as a chapter record. Chapter-level records should keep using `chapter_slug` and `chapter_name`.

## National Story

The national story is a single `scope_type: "national"` record. Use `scope_slug: "national"` unless you are intentionally publishing multiple organization-level stories.

Useful national metrics include:

- `national_teens_reached`
- `national_programs_hosted`
- `national_engagement_moments`
- `national_schools_represented`
- `national_regions_count`
- `national_states_count`
- `national_provinces_count`
- `national_cities_count`
- `national_chapters_count`
- `national_learning_sessions`
- `national_shabbatons`
- `national_new_teens`
- `first_time_teens`
- `national_immersive_teens`
- `national_depth_chapters`: optional depth-card chapter count; when absent, the renderer uses `national_chapters_count`.
- `growth_rate_label`
- `growth_series`: optional array of `{ "year": "2025-2026", "value": 33287 }` rows for the growth card.

Nested national arrays:

- `program_breakdown`: array of `{ "label": "Learning + Educational", "value": 123 }` objects. Public labels should combine equivalent CRM categories when the distinction is not meaningful to the Wrapped audience. Current national labels combine `Learning` and `Educational`, rename `Recruitment` to `Community Building`, and use `Shabbat / Immersive` for Shabbos meals, Shabbatonim, and immersive experiences.
- `region_breakdown`: array of `{ "name", "slug", "teens", "events", "engagement_moments", "chapters", "schools", "map_x", "map_y", "is_international" }` objects.
- `state_breakdown`: array of `{ "country", "state", "name", "schools", "teens", "events", "engagement_moments" }` objects for the school-representation footprint map. Use `country: "US"` for U.S. states and `country: "CA"` for Canadian provinces or territories.
- `impact_tags`: short public tags such as `Belonging`, `Identity`, `Leadership`, `Friendship`, and `Jewish life`.

`map_x` and `map_y` are rough card coordinates, not geographic proof. They should be numbers from 0 to 100. Include international regions in `region_breakdown`; the renderer marks rows with `is_international: true`.

For the public national story, `region_breakdown` can be a curated display roll-up rather than a raw CRM region dump. Current national publishing rules keep `NY JSU` and `NJ/CT JSU` as separate regions, keep `Israel` visible, group small international rows under `International`, and avoid showing raw catch-all buckets such as `National` as regions.

`state_breakdown` is not the official organizational breakdown and should not be treated as a state-level operating report. It is a school-representation footprint based on resolved school geography, not event venue location or chapter territory. State/province totals may not reconcile to national totals because some teens have no resolved school record or no usable school geography. `national_states_count` counts only U.S. states represented by resolved school geography; `national_provinces_count` counts only Canadian provinces/territories; `national_cities_count` counts distinct resolved school city plus state/province pairs in the U.S. and Canada and is directional rather than a precise chapter/city footprint.

See `docs/national-wrapped-sql.md` for the SQL handoff that builds this record from teen-event attendance rows.

## Teen Wrapped Records

Teen records live in `sample-teen-wrapped-2026.json` and are made up. The output of `derive-junior-wrapped.js` is about real teens: keep it out of this repo. The renderer still tolerates older `longest_streak` values, but the teen experience no longer uses consecutive streak copy because not every teen has the same available event calendar.

Useful teen metrics include:

- `events_attended`
- `events_with_peers`
- `schools_in_room`: distinct schools represented across the teen's primary chapter events.
- `board_meetings_attended`: count only events whose event name, program type, or category clearly labels the event as a board meeting.
- `learning_sessions`
- `shabbatons`
- `leadership_moments`
- `chapter_events_hosted`
- `chapter_unique_teens`
- `chapter_engagement_moments`
- `chapter_new_teens`
- `region_unique_teens`
- `region_schools_represented`
- `region_engagement_moments`
- `national_teens_reached`
- `national_programs_hosted`
- `national_engagement_moments`

Use the chapter metrics to describe the teen's actual local room, the region metrics to show the wider regional context, and the national metrics to show the full movement scale. Do not infer `friends_brought` unless the source data includes an inviter relationship.

## Config Overrides

`wrapped-config-2026.json` can define defaults, national defaults, region defaults, program defaults, campaign defaults, chapter overrides, and variants. National overrides live under the top-level `national` object.

Common section keys:

- `brand_logo`: `jsu`, `ncsy`, or `both`.
- `palette`: `electric`, `purple-gold`, or `sunset`.
- `cta_label`: final-card button label.
- `cta_target` or `ctaTarget`: embedded form panel selector, such as `#jsuw-wrapped-interest`.
- `cta_href` or `ctaHref`: direct final-card destination URL. Use `https://`, `http://`, root-relative paths such as `/ncsy-wrapped/`, dot-relative paths, query strings, or fragments. Unsafe protocols such as `javascript:` and `data:` are rejected. When the CTA opens a URL instead of an embedded panel, the widget appends short Gravity Forms-friendly context params such as `wrapped_scope`, `wrapped_slug`, `wrapped_name`, `wrapped_chapter_slug`, `wrapped_chapter`, `wrapped_region`, `wrapped_variant`, `wrapped_year`, and `wrapped_url`. It does not put the full story JSON or metrics in the URL.
- `record_overrides`: corrected data values, such as a fixed `events_hosted` count.
- `card_overrides`: generated-card copy overrides keyed by card id.
- `custom_cards`: extra screens for local story needs.
- `hidden_cards`: generated cards to hide. Cover and final are protected and cannot be hidden.
- `variants`: named versions such as a donor recap.

Metric corrections belong in `record_overrides`, not hardcoded copy, because generated headlines, final-card copy, analytics context, and download images all read from the effective record.

## Card Overrides

Use generated card ids:

- `cover`
- `events`
- `reach`
- `moments`
- `new`
- `repeat`
- `biggest`
- `persona`
- `movement`
- `final`
- `national-teens`
- `national-programs`
- `national-moments`
- `national-footprint`
- `national-immersive`
- `national-regions`
- `national-growth`
- `national-why`

Supported copy fields include `eyebrow`, `headline`, `subtext`, `badge`, `markerText`, and `persona`.

Copy can use placeholders such as `{chapter_name}`, `{events_hosted}`, `{unique_teens}`, `{engagement_moments}`, `{new_teens}`, and `{repeat_attendee_rate_label}`. Prefer placeholders when the copy repeats a metric so later stat corrections stay consistent.

## Custom Cards

Supported `custom_cards` types:

- `text`
- `metric`
- `media`
- aliases: `stat`, `number`, `photo`, `image`

Custom card `id` values are optional. When provided, they must be unique within the same config section and cannot reuse generated story card ids such as `cover`, `events`, `reach`, `moments`, `new`, `repeat`, `biggest`, `persona`, `movement`, or `final`.

Supported placements include:

- `after_cover`
- `after_events`
- `after_reach`
- `after_moments`
- `before_final`
- `end`

Media cards need an image URL through `image_url`, `imageUrl`, or `src`. Use `https://`, `http://`, root-relative paths, dot-relative paths, query strings, or fragments. Unsafe protocols such as `javascript:` and `data:` are rejected.

## Privacy And Placeholder Rules

Do not include teen IDs, student IDs, CRM IDs, names split into first/last/legal name fields, email fields, phone fields, addresses, birth dates, or obvious email or phone values in teen proof-of-concept data.

Do not publish placeholder public story text such as `test`, `sample`, `dummy`, `todo`, `tbd`, `null`, or `undefined`.

## Review Checklist

Before publishing data/config:

1. Run `node validate-wrapped-data.js`.
2. Run `node check-production.js`.
3. Open one default chapter, one chapter variant if present, the picker page, and the final download/share flow.
4. Confirm no visible `undefined`, `null`, broken numbers, or stale placeholders.
5. Confirm the intended JSU or NCSY logo appears.
