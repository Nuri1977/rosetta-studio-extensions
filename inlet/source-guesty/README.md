# Inlet source: Guesty

Reads the listings, reservations and guests of a [Guesty](https://www.guesty.com/) property management account into a warehouse, through the Guesty Open API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Guesty's API documentation, in the shape it documents. This source has **not been run against a real Guesty account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-guesty-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Guesty**, and fill in the form.

## Signing in

**Client ID** and **Client secret**: in Guesty, **Integrations → API & webhooks**, then make a new Open API secret token. Inlet trades them for an access token at Guesty's token address (client credentials, scope `open-api`) and sends it as a bearer token.

**Test source** counts the listings. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client ID | required | From Guesty: Integrations → API & webhooks → New secret token (Open API). |
| Client secret | required | Kept in Studio's keystore. Shown once when the Open API token is made. |
| Start date | none | Read reservations changed on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `listings` | `id` |  | Listings, with their address, capacity and base price |
| `reservations` | `id` | `last_updated_at` | Reservations, with dates, guest count and money totals |
| `guests` | `id` |  | Guest profiles |

Guesty allows only a few new access tokens a day for one client ID, so avoid many Test source runs in a row. Reservations are asked for with only the fields listed above and a `lastUpdatedAt` filter; pick incremental with append and dedupe.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
