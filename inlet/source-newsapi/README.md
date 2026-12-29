# Inlet source: NewsAPI

Reads news from [NewsAPI.org](https://newsapi.org/) into a warehouse: every article that matches your search, the top headlines of a country, and the news sources NewsAPI covers.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NewsAPI's API documentation, in the shape it documents. This source has **not been run against a real NewsAPI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-newsapi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NewsAPI**, and fill in the form.

## Signing in

The **API key** from your NewsAPI.org account page, sent in the X-Api-Key header.

**Test source** reads the list of sources.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key from your NewsAPI.org account page. |
| Search | required | What articles to read, in NewsAPI's search syntax: words, "exact phrases", AND, OR, NOT. |
| Language | `en` | The two letter language of the articles, such as en or de. Empty reads every language. |
| Headlines country | `us` | The two letter country of the top headlines, such as us or gb. |
| Start date | none | The first day of articles to read. Empty reads the last 7 days on the first sync (the free plan reaches back one month). |
| Pages per sync | `1` | How many pages of 100 articles the search reads each sync. The free Developer plan gives 100 results, one page. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `articles` | `url` | `published_at` | One row per article matching the search |
| `top_headlines` | `url` |  | One row per current top headline of the country |
| `sources` | `id` |  | One row per news source |

The search is read from the saved publish time, newest first, 100 articles a page up to the pages set. NewsAPI's free Developer plan is for development only, gives 100 results a search and reaches back one month; articles carry only the first 200 characters of their text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
