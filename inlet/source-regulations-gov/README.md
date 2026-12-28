# Inlet source: Regulations.gov

Reads US federal rulemaking documents (proposed and final rules, notices and supporting material), public comments and dockets, for one agency or all, by when they last changed, into a warehouse, through the [Regulations.gov API v4](https://open.gsa.gov/api/regulationsgov/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Regulations.gov's API documentation, in the shape it documents. This source has **not been run against a real Regulations.gov account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-regulations-gov-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Regulations.gov**, and fill in the form.

## Signing in

Regulations.gov needs a free **api.data.gov key**: sign up on api.data.gov and the key is mailed to you; it is 40 letters and digits. DEMO_KEY works for a quick try. Fill in **Agency** (like EPA) to keep a read to one agency.

**Test source** counts the dockets that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your api.data.gov key, 40 letters and digits (see Signing in). DEMO_KEY works for a quick try, with a very small limit. |
| Agency | none | Only this agency's documents, comments and dockets, by its acronym, like EPA or FDA. Empty reads every agency. |
| Start date | none | Read what changed from this day on (YYYY-MM-DD). Empty reads the last 30 days. |
| Days a request | `7` | How many days each read covers. The API gives at most 5,000 results for one search, so make this smaller for a busy agency. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `documents` | `id` |  | Documents that changed: type, docket, Federal Register number, posted date, comment period, whether it takes comments and whether it was withdrawn |
| `comments` | `id` |  | Public comments that changed: title, posted date and whether it was withdrawn (the list, not the comment text) |
| `dockets` | `id` |  | Dockets that changed: type and title |

Each stream is read in windows of **Days a request** by when things last changed, oldest first, and goes on from an hour before where the last sync stopped. The API gives at most 5,000 results for one search, so a window that holds more is cut short: make the windows smaller for a busy agency. The API reads times as US Eastern time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
