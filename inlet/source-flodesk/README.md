# Inlet source: Flodesk

Reads a [Flodesk](https://flodesk.com/) email marketing account into a warehouse: every subscriber with their status, segments and custom fields, the segments themselves and the webhooks set up.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Flodesk's API documentation, in the shape it documents. This source has **not been run against a real Flodesk account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-flodesk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Flodesk**, and fill in the form.

## Signing in

An **API key** sent as the user name of basic auth (the password stays empty). Make one in Flodesk under Account settings → Integrations → API keys.

**Test source** reads one segment.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Flodesk API key: Account settings → Integrations → API keys. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `subscribers` | `id` |  | One row per subscriber of any status, with segments and custom fields as JSON |
| `segments` | `id` |  | One row per segment |
| `webhooks` | `id` |  | One row per webhook |

Flodesk's API has no filter on changed subscribers, so every sync reads them all, 100 per page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
