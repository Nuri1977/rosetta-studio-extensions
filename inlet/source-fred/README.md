# Inlet source: FRED (St. Louis Fed)

Reads economic data from [FRED](https://fred.stlouisfed.org/), the Federal Reserve Bank of St. Louis database, into a warehouse: the series you name (such as GDP or the unemployment rate) with their details, every observation of each, and the list of data releases.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from FRED's API documentation, in the shape it documents. This source has **not been run against a real FRED account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fred-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → FRED (St. Louis Fed)**, and fill in the form.

## Signing in

A free **API key** from the API Keys page of your account at fredaccount.stlouisfed.org, sent in the api_key query parameter.

**Test source** reads the first series named.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A free FRED API key (32 characters) from the API Keys page of your FRED account at fredaccount.stlouisfed.org. |
| Series | required | FRED series IDs separated by commas, such as GDP, UNRATE or DGS10 (the ID is in the series page address). |
| Start date | none | The first observation date to read. Empty reads each series from its start. |
| Look back (days) | `90` | How far before the last saved date each sync reads again, to pick up revised values. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `series` | `id` |  | One row per series named in the settings: title, frequency, units and when it was last updated |
| `observations` | `series_id`, `date` | `date` | One row per series and date, with its value |
| `releases` | `id` |  | One row per FRED release |

Observations are read from the saved date less the look back (90 days by default), so revised values are picked up; a series added to the settings later starts from the saved date too, so run a full refresh after adding one. FRED allows 120 requests a minute.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
