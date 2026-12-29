# Inlet source: Hacker News

Reads [Hacker News](https://news.ycombinator.com/) stories, comments, job posts and polls into a warehouse, through the public [Hacker News search API](https://hn.algolia.com/api) by Algolia, optionally only the items that match some search words.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Hacker News search (Algolia)'s API documentation, in the shape it documents. This source has **not been run against a real Hacker News search (Algolia) account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-hacker-news-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Hacker News**, and fill in the form.

## Signing in

The Hacker News search API needs no account or key. **Search words** narrow every stream to matching items; leave them empty to read everything.

**Test source** counts the stories the search finds.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search words | none | Optional. Read only items that match these words, like duckdb. Empty reads everything. |
| Start date | none | Read items posted from this day on (YYYY-MM-DD). Empty reads the last 7 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stories` | `id` | `created_at` | Stories with title, link, points and comment count (6-hour windows) |
| `comments` | `id` | `created_at` | Comments with their text and the story they belong to (1-hour windows) |
| `jobs` | `id` | `created_at` | Job posts (1-day windows) |
| `polls` | `id` | `created_at` | Polls (1-day windows) |

Each stream reads time windows from the newest post it already has. The search API gives at most 1,000 items per request, so a window with more items than that loses the rest; with no search words, comments are the stream closest to that limit.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
