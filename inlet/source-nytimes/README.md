# Inlet source: New York Times

Reads from the [New York Times APIs](https://developer.nytimes.com/) into a warehouse: archive articles that match your search with headline, section, byline and keywords, the top stories of the sections you name, the most viewed articles, and this week's best seller lists.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from New York Times's API documentation, in the shape it documents. This source has **not been run against a real New York Times account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nytimes-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → New York Times**, and fill in the form.

## Signing in

An **API key** of an app on developer.nytimes.com, sent as the api-key query parameter. Switch on the Article Search, Top Stories, Most Popular and Books APIs for the app. The free key allows about 5 calls a minute and 500 a day, and the core waits and tries again when it is told to slow down.

**Test source** reads today's most viewed articles.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key of an app on developer.nytimes.com with the Article Search, Top Stories, Most Popular and Books APIs switched on. |
| Article search | none | Words to search articles for, such as climate. Empty reads every article of each day, which uses many calls. |
| Articles start date | none | The first publication day of articles to read. Empty starts 30 days ago. |
| Days per search | `7` | Days covered by one search. The Article Search API gives at most 1,000 articles (100 pages) per search, so use fewer days for a broad search. |
| Top story sections | `home` | Sections separated by commas, such as home, world, business or technology. Empty reads no top stories. |
| Most viewed period | `1` | The most viewed articles of the last 1, 7 or 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `articles` | `id` | `pub_date` | One row per article that matches the search, with headline, section, byline and keywords |
| `top_stories` | `section_name`, `uri` |  | One row per section named in the settings and story |
| `most_viewed` | `id` |  | One row per most viewed article of the chosen period |
| `best_sellers` | `list_id`, `primary_isbn13` |  | One row per best seller list and book, with rank and weeks on the list |

Articles are searched in windows of days from the saved article's day, and articles older than the saved one are left out. One search gives at most 1,000 articles, so use a narrow search or fewer days per search. With the free key's 500 calls a day, a long first sync can take several days of runs.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
