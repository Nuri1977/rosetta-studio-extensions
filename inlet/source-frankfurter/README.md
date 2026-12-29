# Inlet source: Frankfurter

Reads the daily foreign exchange reference rates that the European Central Bank publishes, the latest rates and the list of currencies from [Frankfurter](https://frankfurter.dev/) into a warehouse, through its API v1. It also works with a self-hosted Frankfurter.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Frankfurter's API documentation, in the shape it documents. This source has **not been run against a real Frankfurter account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-frankfurter-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Frankfurter**, and fill in the form.

## Signing in

Frankfurter's public API needs no account or key. Pick a **Base currency** and, if you like, the **Currencies** to read; empty reads every currency. For a self-hosted Frankfurter, fill in its **API address**.

**Test source** reads the latest rates.

## Settings

| Field | Default | Notes |
|---|---|---|
| Base currency | `EUR` | The three-letter currency the rates are quoted against, like EUR or USD. |
| Currencies | none | Three-letter currencies to read rates for, separated by commas, like USD,GBP,JPY. Empty reads every currency Frankfurter has. |
| Start date | none | Read daily rates from this day on (YYYY-MM-DD; the data starts on 1999-01-04). Empty reads the last 365 days. |
| Days read again | `3` | Each sync reads this many days before the last day read again, in case a rate came late. |
| API address | none | For a self-hosted Frankfurter, its address up to /v1. Empty uses the public API. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `daily_rates` | `date`, `base`, `currency` | `date` | One row per working day and currency: the rate of one base currency unit |
| `latest_rates` | `base`, `currency` |  | The rates of the last working day |
| `currencies` | `code` |  | The currencies Frankfurter has, with their names |

`daily_rates` reads up to 180 days a request. The European Central Bank publishes rates on working days only, once a day in the afternoon, Central European time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
