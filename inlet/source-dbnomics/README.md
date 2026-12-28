# Inlet source: DBnomics

Reads the statistics providers that [DBnomics](https://db.nomics.world/) gathers (IMF, ECB, Eurostat, OECD, national offices and more), the datasets of the providers you pick, and the series you pick with every observation, into a warehouse, through the open [DBnomics API](https://api.db.nomics.world/v22/apidocs).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DBnomics's API documentation, in the shape it documents. This source has **not been run against a real DBnomics account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dbnomics-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DBnomics**, and fill in the form.

## Signing in

DBnomics is open, so this source needs no account or key. List the **Series** as provider/dataset/series codes, like IMF/CPI/A.FR.PCPIEC_WT, copied from the DBnomics site. Each provider's own terms of use apply to its data.

**Test source** looks up the series.

## Settings

| Field | Default | Notes |
|---|---|---|
| Series | required | Full DBnomics series codes separated by commas, provider/dataset/series, as the DBnomics site shows them. |
| Providers for datasets | `IMF,ECB` | Provider codes separated by commas, like IMF, ECB, Eurostat or OECD, whose dataset lists to read. |
| Start date | none | The first period of observations to read. Empty starts on Jan 1 2000. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `providers` | `code` |  | Every provider on DBnomics: code, name, region, website and when it was last updated |
| `datasets` | `provider_code`, `code` |  | The datasets of each provider you pick: code, name and number of series |
| `series` | `series_id` |  | The series you pick: provider, dataset, code, name, frequency and dimensions |
| `observations` | `series_id`, `period` | `period_start_day` | One row per series and period: the period, the first day it covers and the value (empty when missing) |

Providers, datasets and series are read whole on each sync. Observations are kept from the start date, and later syncs read the last 400 days again, since providers revise recent figures.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
