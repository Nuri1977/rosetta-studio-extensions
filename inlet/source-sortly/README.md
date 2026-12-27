# Inlet source: Sortly

Reads the items and folders, custom fields and units of measure of a [Sortly](https://www.sortly.com/) inventory into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sortly's API documentation, in the shape it documents. This source has **not been run against a real Sortly account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sortly-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sortly**, and fill in the form.

## Signing in

**Secret key**: in Sortly, **Settings → API**, generate a key (Sortly's API comes with some plans only). It is sent as a bearer token.

**Test source** reads one item. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret key | required | Kept in Studio's keystore. A Sortly API secret key: Settings → API → Generate new key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `items` | `id` |  | One row per item or folder (type tells which), with its folder (parent_id), quantity, minimum quantity, price, tags and custom field values |
| `custom_fields` | `id` |  | One row per custom field, with its type and options |
| `units` | `id` |  | One row per unit of measure |

All streams are read whole on every sync, 100 a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
