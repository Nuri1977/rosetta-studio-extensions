# Inlet source: Cloudbeds

Reads the properties, room types and reservations of a [Cloudbeds](https://www.cloudbeds.com/) hotel or hostel account into a warehouse, through its API v1.2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Cloudbeds's API documentation, in the shape it documents. This source has **not been run against a real Cloudbeds account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cloudbeds-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Cloudbeds**, and fill in the form.

## Signing in

**API key**: in Cloudbeds, **Account → Apps & Marketplace → API credentials**, with read scopes for hotels, rooms and reservations. It is sent in the `x-api-key` header.

**Test source** counts the properties the key can see. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Cloudbeds API key: Account → Apps & Marketplace → API credentials (with read scopes for hotel, room and reservation). |
| Start date | none | Read reservations changed on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `properties` | `property_id` |  | Properties the key can see, with their time zone and currency |
| `room_types` | `room_type_id` |  | The room types of each property |
| `reservations` | `reservation_id` | `date_modified` | Reservations of each property, with dates, guest, source and balance |

Room types and reservations are read property by property. Cloudbeds gives reservation times in the property's own time zone, without an offset. Pick incremental with append and dedupe for reservations.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
