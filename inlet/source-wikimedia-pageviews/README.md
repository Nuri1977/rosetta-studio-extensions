# Inlet source: Wikimedia Pageviews

Reads public traffic counts of Wikipedia and the other Wikimedia wikis from the [Wikimedia Analytics API](https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/) into a warehouse: daily views of the articles you name, daily views of the whole wiki, and the estimated unique devices that visited it each day, counted by how they were made (desktop, mobile web or app) and by whom (people or crawlers).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Wikimedia's API documentation, in the shape it documents. This source has **not been run against a real Wikimedia account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-wikimedia-pageviews-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Wikimedia Pageviews**, and fill in the form.

## Signing in

Nothing: the Analytics API is free and needs no key. Wikimedia asks every caller for a user agent that says who it is, so this source sends one, with the contact in the settings if you give one. The core waits and tries again when it is told to slow down.

**Test source** reads the last week of views of the wiki, so a wrong address shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Wiki | required | The wiki to count, by its address, such as en.wikipedia.org, de.wikipedia.org or commons.wikimedia.org. |
| Articles | none | Article titles separated by commas, as in their address (spaces or underscores both work), such as Albert_Einstein,Python (programming language). Empty reads no article views. |
| Access | `all-access` | Which views to count, by how they were made. |
| Agent | `user` | Whose views to count: people (user), every agent, or only crawlers or other automated agents. |
| Start date | none | The first day to read. Empty starts 30 days ago; the data goes back to July 2015. |
| Contact | none | An email address or web page added to the user agent of every call, as Wikimedia asks of API users. Empty sends no contact. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `article_views_daily` | `project`, `article`, `access`, `agent`, `day` |  | One row per chosen article and day: its views, by the access and agent in the settings |
| `project_views_daily` | `project`, `access`, `agent`, `day` |  | One row per day: the views of the whole wiki, by the access and agent in the settings |
| `unique_devices_daily` | `project`, `access_site`, `day` |  | One row per day: estimated unique devices on all sites, with the offset and underestimate it is made of |

Counts for a day come out the next day, and each sync reads the last two days again. The API answers not found for a range with no views at all, so an article with no views since the start date, or a misspelt title, stops its read with that message. Article titles are as in their address, with underscores for spaces.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
