# Inlet source: Hong Kong Monetary Authority

Reads the daily statistics that the [Hong Kong Monetary Authority](https://www.hkma.gov.hk/) publishes, the Hong Kong dollar exchange rates, the interbank interest rates and the interbank liquidity figures, into a warehouse, through the public [HKMA Open API](https://apidocs.hkma.gov.hk/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from HKMA's API documentation, in the shape it documents. This source has **not been run against a real HKMA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-hkma-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Hong Kong Monetary Authority**, and fill in the form.

## Signing in

The data is public, so this source needs no account or key. Pick a **Start date** if you want less than the years since 2020.

**Test source** reads one day of exchange rates.

## Settings

| Field | Default | Notes |
|---|---|---|
| Start date | none | The first day to read, as YYYY-MM-DD. Empty starts on Jan 1 2020. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `exchange_rates` | `end_of_day` | `end_of_day` | Hong Kong dollars per unit of 17 currencies each business day, with the effective exchange rate index |
| `interbank_rates` | `end_of_day` | `end_of_day` | Interbank interest rates each business day, overnight to 12 months |
| `interbank_liquidity` | `end_of_date` | `end_of_date` | The convertibility undertaking, base rate, HIBOR fixings, index and aggregate balance each day |

Each stream is read 100 days a request, oldest first, from the start date or from the last saved day, which is read again so a revised figure replaces the old one. The HKMA answers a refused request with HTTP 200 and an error code; the hook turns that into an error with its text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
