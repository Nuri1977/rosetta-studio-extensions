# Inlet source: OpenFEC

Reads U.S. federal election candidates and committees of an election cycle, and the financial reports committees file, with their totals, from the Federal Election Commission's [OpenFEC](https://api.open.fec.gov/developers/) API into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenFEC's API documentation, in the shape it documents. This source has **not been run against a real OpenFEC account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openfec-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenFEC**, and fill in the form.

## Signing in

Get a free **API key** from api.data.gov (linked from api.open.fec.gov/developers) and paste it in; it is sent as the `api_key` parameter. `DEMO_KEY` works for a try but allows only a few requests an hour. A normal key allows 1,000 requests an hour; the core waits when it is told to slow down.

**Test source** counts the candidates of the cycle.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A free api.data.gov key (api.open.fec.gov/developers). DEMO_KEY works for a try, with a very low limit. |
| Election cycle | none | The two-year period, named by its even year, like 2026. Empty reads the current one. |
| Office | none | H (House), S (Senate) or P (President). Empty reads every office. |
| State | none | Two-letter state code, like CA. Empty reads every state. |
| Committee IDs | none | Read filings of only these committees, like C00401224, separated by commas. Empty reads every filing. |
| Start date | none | Read filings received on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `candidates` | `candidate_id` |  | Candidates of the cycle, with party, office, state, district and status |
| `committees` | `committee_id` |  | Committees of the cycle, with type, designation, party and treasurer |
| `filings` | `file_number` | `receipt_date` | Reports filed, with form, period, totals and links to the filing |

`candidates` and `committees` are read whole, 100 a request; a whole cycle across every state is tens of thousands of committees, so a state narrows it a lot. `filings` reads reports received since the last receipt day it saw.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
