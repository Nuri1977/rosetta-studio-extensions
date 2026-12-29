# Inlet source: The Guardian

Reads published content from [The Guardian](https://www.theguardian.com/) into a warehouse through its [Open Platform](https://open-platform.theguardian.com/): articles, live blogs and other content with headline, byline, word count and tags, plus the list of sections and editions. You can keep it to some sections or to content that matches search words.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from The Guardian's API documentation, in the shape it documents. This source has **not been run against a real The Guardian account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-the-guardian-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → The Guardian**, and fill in the form.

## Signing in

With an **API key**: register at open-platform.theguardian.com for a developer key (free for non-commercial use, with a daily call limit). Studio keeps it in its keystore.

**Test source** reads the list of sections.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your Open Platform API key, from open-platform.theguardian.com (the free developer key works). |
| Start date | none | The first day of content to read, by when it was last changed. Empty starts 30 days ago. |
| Sections | none | Section IDs separated by \| to read only those, such as technology\|business (the id column of the sections stream). Empty reads every section. |
| Search words | none | Words the content must match, in the API's search syntax (AND, OR, NOT, quotes). Empty reads everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `content` | `id` | `last_modified` | One row per piece of content: section, pillar, title, link, publication and change times, headline, trail text, byline, word count and tag IDs |
| `sections` | `id` |  | One row per section, with the editions it is in |
| `editions` | `id` |  | One row per edition (UK, US, Australia, international and Europe) |

Content is read by when it last changed, oldest first, from the day of the saved change time, so an edited story is read again and kept once by its ID. The content API gives the article text only with a body field, which this source leaves out.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
