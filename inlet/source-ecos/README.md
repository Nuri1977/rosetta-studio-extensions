# Inlet source: Bank of Korea (ECOS)

Reads statistics from the [Bank of Korea](https://www.bok.or.kr/)'s Economic Statistics System (ECOS), such as the base rate, exchange rates and price indexes, with the list of statistic tables and the 100 key statistics, into a warehouse, through the [ECOS Open API](https://ecos.bok.or.kr/api/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ECOS's API documentation, in the shape it documents. This source has **not been run against a real ECOS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ecos-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bank of Korea (ECOS)**, and fill in the form.

## Signing in

Sign up on the ECOS Open API site, ask for a free **API key** and paste it here; ECOS takes it in the request address. List the **Series** to read as table code / cycle / item codes, like 722Y001/D/0101000.

**Test source** reads one statistic table.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The authentication key from the ECOS Open API service (ask for one for free after signing up there). |
| Series | required | Series as table code / cycle / item codes, separated by commas, like 722Y001/D/0101000 (base rate, daily) or 731Y001/D/0000001 (won per US dollar). Cycle is D, M, Q, S or A. |
| Start date | none | The first day of observations to read; monthly, quarterly and yearly series start at its period. Empty starts on Jan 1 2020. |
| Language | `en` | The language of names in the answers. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `statistic_tables` | `stat_code` |  | Every ECOS statistic table: its parent, code, name, cycle and source |
| `key_statistics` | `keystat_name` |  | The 100 key statistics with their latest value, period and unit |
| `observations` | `series`, `time` | `period_start` | Each series' values by period, with the table, item names, unit and weight |

Tables and observations are read 1,000 rows a request. Observations are read one series at a time, from the start date or from the last saved period, in the series' cycle (YYYYMMDD, YYYYMM, YYYYQn, YYYYSn or YYYY), and the last saved period is read again. ECOS answers a refused request with HTTP 200 and a result code; INFO-200 (no data) reads as no rows, any other code stops the read with its message.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
