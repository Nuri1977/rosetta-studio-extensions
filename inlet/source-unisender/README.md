# Inlet source: Unisender

Reads a [Unisender](https://www.unisender.com/) email and SMS marketing account into a warehouse: the lists, the campaigns sent with their status, the messages (letters) behind them, and the contact fields and tags.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Unisender's API documentation, in the shape it documents. This source has **not been run against a real Unisender account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-unisender-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Unisender**, and fill in the form.

## Signing in

An **API key** sent as the api_key query parameter. Find it in Unisender under Settings → Integrations and API.

**Test source** lists the lists; Unisender answers a refused key with an error in a normal answer, which is reported.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Unisender API key: Settings → Integrations and API. |
| Start date | none | Campaigns started and messages made before this time are not read. Empty reads them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `lists` | `id` |  | One row per list |
| `campaigns` | `id` |  | One row per campaign, 1,000 per page, from the start date on |
| `messages` | `id` |  | One row per message (letter or SMS), from the start date on |
| `fields` | `id` |  | The contact fields of the account |
| `tags` | `id` |  | The tags of the account |

Times are given without a zone and kept as UTC. Every sync reads everything from the start date on again.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
