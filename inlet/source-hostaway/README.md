# Inlet source: Hostaway

Reads the listings, reservations and guest conversations of a [Hostaway](https://www.hostaway.com/) vacation rental account into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Hostaway's API documentation, in the shape it documents. This source has **not been run against a real Hostaway account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-hostaway-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Hostaway**, and fill in the form.

## Signing in

**Account ID** and **API key**: in Hostaway, **Settings → Hostaway API → Create**. Inlet trades them for an access token at Hostaway's `accessTokens` address (client credentials, scope `general`) and sends it as a bearer token.

**Test source** counts the listings. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account ID | required | Your Hostaway account ID: Settings → Hostaway API → Create (it is the client ID). |
| API key | required | Kept in Studio's keystore. The API key shown once when the Hostaway API credentials are made (the client secret). |
| Start date | none | Read reservations with activity on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `listings` | `id` |  | Listings, with their address, capacity and base price |
| `reservations` | `id` | `latest_activity_on` | Reservations from every channel, with dates, guest, total and status |
| `conversations` | `id` |  | Guest conversations, with their reservation and last message times |

Reservations are asked for by the day of their latest activity, so a sync reads that whole day again; pick incremental with append and dedupe.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
