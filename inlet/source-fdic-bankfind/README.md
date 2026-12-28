# Inlet source: FDIC BankFind

Reads public bank data from the US Federal Deposit Insurance Corporation's [BankFind Suite API](https://api.fdic.gov/banks/docs/) into a warehouse: FDIC-insured banks with their location, class, regulator and latest assets, deposits and income, every bank failure with its resolution and estimated loss, and, when you switch it on, every branch office.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the FDIC's API documentation, in the shape it documents. This source has **not been run against a real the FDIC account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fdic-bankfind-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → FDIC BankFind**, and fill in the form.

## Signing in

Nothing is needed: the API is public. A free API key from api.fdic.gov is optional and raises the request limit.

**Test source** asks for one bank.

## Settings

| Field | Default | Notes |
|---|---|---|
| State | none | Optional. A two-letter state code, such as NY, to read only that state's banks, failures and branches. Empty reads the whole country. |
| Active banks only | `true` | Off also reads banks that have closed or merged (about 27,000 more). |
| Read branches | `false` | On reads every branch office as well (about 75,000 for the whole country). |
| API key | none | Kept in Studio's keystore. Optional. A free key from api.fdic.gov raises the request limit. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `institutions` | `cert` |  | One row per FDIC-insured bank (certificate number): name, place, active flag, class, regulator, assets, deposits and income in thousands of dollars, report and establishment dates |
| `failures` | `cert` |  | One row per failed bank: name, place, failure date and year, resolution type, assets and deposits at failure and estimated loss |
| `locations` | `uninum` |  | One row per branch office (unique number): bank, office name and number, main office flag, service type, address and coordinates (only when Read branches is on) |

Every stream is read whole on each sync, 1,000 rows a request. Dates are kept as the text the API sends. Money columns are in thousands of dollars, as the FDIC reports them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
