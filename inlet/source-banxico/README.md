# Inlet source: Banco de México (SIE)

Reads economic and financial series from [Banco de México](https://www.banxico.org.mx/)'s Economic Information System (SIE), such as the FIX exchange rate, TIIE rates and the target rate, with their metadata, into a warehouse, through the [SIE API](https://www.banxico.org.mx/SieAPIRest/service/v1/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Banco de México's API documentation, in the shape it documents. This source has **not been run against a real Banco de México account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-banxico-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Banco de México (SIE)**, and fill in the form.

## Signing in

Ask for a free **query token** on Banxico's SIE API page and paste it into **Query token**; it is sent as the Bmx-Token header. List the **Series** to read by their SIE ids.

**Test source** reads the latest value of the first series.

## Settings

| Field | Default | Notes |
|---|---|---|
| Query token | required | Kept in Studio's keystore. Your SIE API query token (Bmx-Token), which Banxico gives for free on its SIE API page. |
| Series | required | SIE series ids separated by commas, like SF43718 (FIX exchange rate), SF43783 (28-day TIIE) or SF61745 (target rate). At most 20. |
| Start date | none | The first day of observations to read. Empty starts on Jan 1 2020. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `series` | `series_id` |  | Each series you pick: title, first and last day, frequency, figure type and unit |
| `observations` | `series_id`, `date` | `date` | Each series' values by day (or by period for monthly series), with N/E as empty |
| `latest_observations` | `series_id` |  | The latest value Banxico has for each series |

Observations are read one series a request, from the start date or from the last saved day, which is read again so a revised figure replaces the old one. The SIE API writes days as dd/mm/yyyy and values with commas between thousands; the hooks turn them into dates and numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
