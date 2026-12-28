# Inlet source: Banco Central do Brasil

Reads public data from the [Banco Central do Brasil](https://dadosabertos.bcb.gov.br/)'s open data APIs into a warehouse: the values of the SGS time series you choose (Sistema Gerenciador de Séries Temporais, such as the Selic rate or IPCA inflation), the PTAX exchange rate quotes of the currencies you choose against the real, and the list of currencies.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the Banco Central do Brasil's API documentation, in the shape it documents. This source has **not been run against a real the Banco Central do Brasil account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-banco-central-do-brasil-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Banco Central do Brasil**, and fill in the form.

## Signing in

Nothing: the APIs are public and need no key.

**Test source** asks the PTAX service for one currency.

## Settings

| Field | Default | Notes |
|---|---|---|
| SGS series | `432,433` | SGS series codes, separated by commas, such as 432 (the Selic target rate) or 433 (IPCA monthly inflation). Empty leaves the series_values stream out. |
| PTAX currencies | `USD,EUR` | Currency symbols, separated by commas, for the PTAX quotes against the real. Empty leaves the exchange_rates stream out. |
| Start date | none | The first day to read. Empty starts 30 days ago. Daily series take at most ten years in one request, so start no more than ten years back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `series_values` | `series_code`, `date` | `date` | One row per series and day: the value |
| `exchange_rates` | `currency`, `quoted_at`, `bulletin` | `quoted_at` | One row per currency, quote time and bulletin (opening, intermediate or the closing PTAX): buy and sell rate and parity |
| `currencies` | `symbol` |  | One row per currency: symbol, name and parity type |

Both incremental streams ask from the saved day to today, so the last day is read again and replaced under the key. Daily SGS series answer at most ten years in one request, so keep the start date within ten years. PTAX times are Brasília time with no zone and are read as UTC-3. SGS days come as dd/mm/yyyy and are turned into dates.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
