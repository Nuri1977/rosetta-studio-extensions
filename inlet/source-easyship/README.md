# Inlet source: Easyship

Reads the shipments, saved addresses and products of an [Easyship](https://www.easyship.com/) account into a warehouse, through its public REST API (version 2024-09).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Easyship's API documentation, in the shape it documents. This source has **not been run against a real Easyship account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-easyship-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Easyship**, and fill in the form.

## Signing in

**API access token**: in Easyship, **Connect → Add new → API Integration**, then copy the production token (it starts `prod_`). It is sent as a bearer token.

**Test source** lists one shipment. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API access token | required | Kept in Studio's keystore. An Easyship production access token: Connect → Add new → API Integration, then copy the production token (prod_…). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `shipments` | `easyship_shipment_id` |  | Shipments, with their label, pickup and delivery states, chosen courier and first rate's total charge |
| `addresses` | `id` |  | Saved sender and return addresses |
| `products` | `id` |  | Products in the catalog, with customs details |

Every stream is read whole on each sync (100 records a page), so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
