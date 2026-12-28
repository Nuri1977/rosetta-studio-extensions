# Inlet source: iNaturalist

Reads nature observations with their species, place and identifications, species counts, and the chosen places, taxa and projects from [iNaturalist](https://www.inaturalist.org/) into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from iNaturalist's API documentation, in the shape it documents. This source has **not been run against a real iNaturalist account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-inaturalist-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → iNaturalist**, and fill in the form.

## Signing in

Reading public observations from the iNaturalist API needs no account or key. Fill in at least one of **Place IDs**, **Taxon IDs**, **Users** or **Project IDs**, so the whole site is not read. iNaturalist asks for about one request a second and at most 10,000 a day; the core waits when it is told to slow down. Locations of threatened species come obscured.

**Test source** counts the observations that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| Place IDs | none | iNaturalist place IDs (the number in an inaturalist.org/places/ address or the place_id in a search address), separated by commas. |
| Taxon IDs | none | iNaturalist taxon IDs (the number in an inaturalist.org/taxa/ address), separated by commas, like 3 for birds. |
| Users | none | iNaturalist user names, separated by commas. |
| Project IDs | none | iNaturalist project IDs or slugs, separated by commas. |
| Quality grade | none | Only observations of this grade: research, needs_id or casual. Empty reads all. |
| Start date | none | Read observations changed on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `observations` | `id` | `updated_at` | Observations matching the filters, with species, observer, place, location and identification counts |
| `species_counts` | `taxon_id` |  | How many observations each species has under the filters |
| `places` | `id` |  | The chosen places |
| `taxa` | `id` |  | The chosen taxa, with rank, common name and observation count |
| `projects` | `id` |  | The chosen projects |

`observations` reads the observations changed since the last sync, 200 a request in id order; a first sync of a busy place reads many pages. The date `observed_on` is the observer's own day.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
