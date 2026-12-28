# Inlet source: Lodgify

Reads the properties, room types and bookings of a [Lodgify](https://www.lodgify.com/) vacation rental account into a warehouse, through its public API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Lodgify's API documentation, in the shape it documents. This source has **not been run against a real Lodgify account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-lodgify-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Lodgify**, and fill in the form.

## Signing in

**API key**: in Lodgify, **Settings → Public API**, then generate a key. It is sent in the `X-ApiKey` header.

**Test source** counts the properties. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Lodgify public API key: Settings → Public API → Generate API key. |
| Start date | none | Read bookings changed on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `properties` | `id` |  | Properties, with their address, prices and currency |
| `rooms` | `id` |  | The room types of each property |
| `bookings` | `id` | `updated_at` | Bookings of every stay, with the guest, rooms and amounts |

Room types are read property by property. Bookings are read with `stayFilter=All`, so past, current and upcoming stays come back; pick incremental with append and dedupe so a changed booking replaces its old row.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
