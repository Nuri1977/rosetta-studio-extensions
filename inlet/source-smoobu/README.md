# Inlet source: Smoobu

Reads the apartments and reservations of a [Smoobu](https://www.smoobu.com/) vacation rental account into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Smoobu's API documentation, in the shape it documents. This source has **not been run against a real Smoobu account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-smoobu-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Smoobu**, and fill in the form.

## Signing in

**API key**: in Smoobu, **Settings → Advanced → API keys**. It is sent in the `Api-Key` header.

**Test source** reads the account's own user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Smoobu API key: Settings → Advanced → API keys. |
| Start date | none | Read reservations changed on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `apartments` | `id` |  | Apartments, by id and name |
| `apartment_details` | `id` |  | Each apartment's address, rooms, equipment and price range |
| `reservations` | `id` | `modified_at` | Reservations and cancellations, with the guest, channel and amounts |

Apartment details are read one apartment at a time. Reservations are asked for by the day they last changed, so a sync reads that whole day again; pick incremental with append and dedupe.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
