# Inlet source: Bank of Canada Valet

Reads public data from the [Bank of Canada](https://www.bankofcanada.ca/valet/docs)'s Valet API into a warehouse: the observations of the series you choose, such as daily exchange rates or the policy interest rate, and the lists of every series and group with their labels.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the Bank of Canada's API documentation, in the shape it documents. This source has **not been run against a real the Bank of Canada account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bank-of-canada-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bank of Canada Valet**, and fill in the form.

## Signing in

Nothing: the Valet API is public and needs no key.

**Test source** asks for the list of groups.

## Settings

| Field | Default | Notes |
|---|---|---|
| Series | `FXUSDCAD,FXEURCAD` | Series names, separated by commas, such as FXUSDCAD (US dollar daily rate) or V39079 (the target for the overnight rate). Empty leaves the observations stream out. |
| Start date | none | The first observation day to read. Empty starts 30 days ago; an early day such as 2017-01-01 reads the whole history. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `observations` | `series`, `date` | `date` | One row per series and day: the value and the series label |
| `series` | `name` |  | One row per series: name, label, description and link |
| `groups` | `name` |  | One row per group of series: name, label, description and link |

observations asks for each series from the saved day on, so the last day is read again on each sync and replaced under the key. A series name the API does not know answers 404 and stops the sync with its message. Values come as text and are read as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
