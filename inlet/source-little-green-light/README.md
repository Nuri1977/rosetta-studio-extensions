# Inlet source: Little Green Light

Reads the constituents, gifts, funds, campaigns, appeals and events of a [Little Green Light](https://www.littlegreenlight.com/) donor database into a warehouse, through its API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Little Green Light's API documentation, in the shape it documents. This source has **not been run against a real Little Green Light account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-little-green-light-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Little Green Light**, and fill in the form.

## Signing in

**API key**: in Little Green Light, **Settings → Integration settings → API keys**, then add a key. It is sent as a bearer token.

**Test source** counts the funds. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key: Settings → Integration settings → API keys in Little Green Light. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `constituents` | `id` |  | People and organizations, with their emails, phones and addresses as JSON |
| `gifts` | `id` |  | Gifts with their campaign, fund, appeal and event |
| `funds` | `id` |  | Funds |
| `campaigns` | `id` |  | Campaigns |
| `appeals` | `id` |  | Appeals |
| `events` | `id` |  | Events |

Every stream is read whole each sync, 25 records a page; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
