# Inlet source: Comeet

Reads the open positions of a company's [Comeet](https://www.comeet.com/) careers site into a warehouse, through its Careers API 2.0.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Comeet's API documentation, in the shape it documents. This source has **not been run against a real Comeet account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-comeet-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Comeet**, and fill in the form.

## Signing in

**Company UID and Careers API token**: in Comeet, **Company settings → Careers website → Careers API**. The token is sent as the `token` query parameter.

**Read descriptions** also reads each position's description sections.

**Test source** counts the positions. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Company UID | required | The company UID, from Comeet: Company settings → Careers website → Careers API. |
| Careers API token | required | Kept in Studio's keystore. The Careers API token shown beside the company UID. |
| Read descriptions | `true` | Also read each position's description sections (HTML). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `positions` | `uid` |  | The positions published on the careers site, with department, location, categories and (optionally) description sections |

The Careers API lists the published positions in one answer, so the stream is read whole on each sync; pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
