# Inlet source: Semantic Scholar

Reads research literature from [Semantic Scholar](https://www.semanticscholar.org/) into a warehouse: the papers that match a search (title, venue, citation counts, open access link, authors), and the authors you name with all their papers.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Semantic Scholar's API documentation, in the shape it documents. This source has **not been run against a real Semantic Scholar account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-semantic-scholar-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Semantic Scholar**, and fill in the form.

## Signing in

An optional **API key** from semanticscholar.org/product/api, sent in the x-api-key header. Without one the API still answers, at a lower rate shared by everyone who has no key.

**Test source** runs the search once.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | none | Kept in Studio's keystore. An API key from semanticscholar.org/product/api. Empty works too, at the lower rate that unauthenticated users share. |
| Search | required | Words the papers must match (Semantic Scholar bulk search syntax: quotes for a phrase, + and \| for and and or). |
| Fields of study | none | Only papers in these fields, separated by commas, such as Computer Science or Medicine. Empty reads every field. |
| Start date | none | Only papers published on or after this day. Empty starts a year ago. |
| Look back (days) | `30` | How far before the last saved publication day each sync reads again, for papers indexed late. |
| Author IDs | none | Semantic Scholar author IDs separated by commas (the number in an author page address). Empty reads no authors. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `papers` | `paper_id` | `publication_date` | One row per paper that matches the search, oldest publication first |
| `authors` | `author_id` |  | One row per author named in the settings: affiliations, paper count, citations and h-index |
| `author_papers` | `author_id`, `paper_id` |  | One row per author and paper |

Papers are read from the saved publication day less the look back (30 days by default); citation counts of older papers are only brought up to date by a full refresh. Changing the search starts from the saved day too, so run a full refresh after changing it. Papers with only a year and no publication day are read when the year matches.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
