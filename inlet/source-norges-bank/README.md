# Inlet source: Norges Bank

Reads the dataflows of [Norges Bank](https://www.norges-bank.no/), Norway's central bank, the exchange rates of the currencies you pick against the Norwegian krone and the interest rate series you pick (like the policy rate and NOWA), into a warehouse, through its open [SDMX API](https://app.norges-bank.no/query/index.html).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Norges Bank's API documentation, in the shape it documents. This source has **not been run against a real Norges Bank account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-norges-bank-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Norges Bank**, and fill in the form.

## Signing in

The data is open, so this source needs no account or key. List the **Currencies** to read against NOK, like USD,EUR,SEK, pick a **Frequency** and list any **Interest rate series**, like KPRA.SD.R. Some rates are quoted per 100 units: the unit_mult column says so.

**Test source** reads the last exchange rate of each currency.

## Settings

| Field | Default | Notes |
|---|---|---|
| Currencies | required | Currency codes separated by commas, like USD, EUR or GBP, to read against the Norwegian krone. |
| Frequency | `B` | Banking days (B), monthly (M), quarterly (Q) or yearly (A) averages, for exchange rates and interest rates. |
| Interest rate series | `KPRA.SD.R` | Interest rate series keys without the frequency, separated by commas, like KPRA.SD.R (the policy rate) or NOWA.ON.R (NOWA). Empty leaves interest rates out. |
| Start date | none | The first day to read. Empty starts on Jan 1 2020. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `dataflows` | `id` |  | Every dataflow: id, agency, version, name and description |
| `exchange_rates` | `series_key`, `period_start` | `period_start` | One row per currency and period: NOK per unit (or per 100 units, see unit_mult), with the series key and its dimensions |
| `interest_rates` | `series_key`, `period_start` | `period_start` | One row per interest rate series and period: the rate, with the series key, instrument and tenor |

Dataflows are read whole on each sync. Rates are read from the start date, and later syncs start at the last saved period.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
