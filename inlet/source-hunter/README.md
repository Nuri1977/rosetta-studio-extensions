# Inlet source: Hunter

Reads the saved leads, lead lists, email campaigns and campaign recipients of a [Hunter](https://hunter.io) account into a warehouse, through the Hunter API v2 (`https://api.hunter.io/v2`). It reads what is saved in the account; it runs no searches and uses no search credits.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Hunter's API documentation, in the shape it documents. This source has **not been run against a real Hunter account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-hunter-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Hunter**, and fill in the form.

## Signing in

1. **API key**: in Hunter, **API → API keys**. It is sent as the `api_key` query parameter, as Hunter's API asks.

**Test source** reads your Hunter account details. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Hunter, API → API keys. Copy a key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `leads` | `id` |  | Saved leads, 100 a page, with verification status and lead list |
| `leads_lists` | `id` |  | Lead lists, with how many leads each has |
| `campaigns` | `id` |  | Email campaigns, with their state |
| `campaign_recipients` | `campaign_id`, `email` |  | Recipients of each campaign, with sending status |

The API has no filter for what changed, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
