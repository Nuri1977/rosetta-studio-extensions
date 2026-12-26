# Inlet source: GoatCounter

Reads the sites, pages (paths and events), daily visit totals and browser, system and location totals of a [GoatCounter](https://www.goatcounter.com) site, hosted or on your own server, into a warehouse, through its API (`<address>/api/v0`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GoatCounter's API documentation, in the shape it documents. This source has **not been run against a real GoatCounter account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-goatcounter-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GoatCounter**, and fill in the form.

## Signing in

1. **Site address**: the address of your dashboard.
2. **API token**: in GoatCounter, **Settings → API → New token**, with the Read statistics permission. It is sent as a bearer token.

**Test source** reads your user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of your GoatCounter dashboard, such as https://mysite.goatcounter.com, or your own server. |
| API token | required | Kept in Studio's keystore. In GoatCounter, Settings → API → New token, with the Read statistics permission. |
| Start date | none | Count visits from this day (YYYY-MM-DD). Empty for 2019-01-01. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `sites` | `id` |  | The site and its sub-sites |
| `paths` | `id` |  | Every page path and event, 200 a page |
| `daily_totals` | `day` |  | Visits each day from the start date to today, with the 24 hourly counts as JSON |
| `browsers` | `id` |  | Visits by browser over the whole period (top 100) |
| `systems` | `id` |  | Visits by operating system over the whole period (top 100) |
| `locations` | `id` |  | Visits by country over the whole period (top 100) |

Every stream is read whole on each sync, so the totals always cover the start date up to today.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
