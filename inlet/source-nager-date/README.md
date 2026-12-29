# Inlet source: Nager.Date

Reads the public holidays and long weekends of the countries and years you choose, with details of each country and the list of countries it has, from [Nager.Date](https://date.nager.at/) into a warehouse, through its API v3. It also works with a self-hosted Nager.Date.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Nager.Date's API documentation, in the shape it documents. This source has **not been run against a real Nager.Date account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nager-date-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Nager.Date**, and fill in the form.

## Signing in

Nager.Date's public API needs no account or key. Fill in the **Countries** as two-letter codes. For a self-hosted Nager.Date, fill in its **API address**.

**Test source** reads the details of the first country.

## Settings

| Field | Default | Notes |
|---|---|---|
| Countries | required | Two-letter country codes (ISO 3166-1), separated by commas, like MK,DE,US. |
| First year | none | The first year to read. Empty reads from last year. |
| Years ahead | `1` | How many years after this one to read too, 0 to 5. |
| API address | none | For a self-hosted Nager.Date, its address up to /api/v3. Empty uses the public API. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `public_holidays` | `country_code`, `date`, `name` |  | One row per holiday, country and day, with its local name, whether it is fixed and nationwide, its regions and its types |
| `long_weekends` | `country_code`, `start_date` |  | Long weekends of each country and year, and the bridge days they need |
| `countries` | `country_code` |  | Name, official name, region and neighbours of each chosen country |
| `available_countries` | `country_code` |  | Every country Nager.Date has |

Every stream is read whole on each sync; holidays are one request per country and year, from **First year** to this year plus **Years ahead**.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
