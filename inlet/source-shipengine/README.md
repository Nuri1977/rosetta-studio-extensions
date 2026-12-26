# Inlet source: ShipEngine

Reads the shipments, labels, carrier accounts and warehouses of a [ShipEngine](https://www.shipengine.com) account into a warehouse, through ShipEngine's REST API (`https://api.shipengine.com/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ShipEngine's API documentation, in the shape it documents. This source has **not been run against a real ShipEngine account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-shipengine-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ShipEngine**, and fill in the form.

## Signing in

1. **API key**: in the ShipEngine dashboard, **API Management**, copy a key. It is sent in the `API-Key` header. A sandbox key (starting with `TEST_`) reads the sandbox.

**Test source** lists your carrier accounts (`GET /v1/carriers`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A ShipEngine API key: in the ShipEngine dashboard, API Management, copy a production key (or a sandbox key, which starts with TEST_). |
| Start date | none | Read shipments changed and labels made on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `shipments` | `id` | `modified_at` | Ship-to name, city and country taken out; packages and tags as JSON |
| `labels` | `id` | `created_at` | Cost and insurance cost as numbers, with the currency |
| `carriers` | `id` |  | Services as JSON |
| `warehouses` | `id` |  |  |

Shipments are read from the start date, then only those changed since the last one read, less an hour, with `modified_at_start`; labels the same way by `created_at_start`. Carriers and warehouses are read whole on each sync. Lists are read 100 records a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
