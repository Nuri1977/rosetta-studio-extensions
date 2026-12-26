# Inlet source: Ticket Tailor

Reads the event series, events, orders and issued tickets of a [Ticket Tailor](https://www.tickettailor.com) box office into a warehouse, through Ticket Tailor's REST API (`https://api.tickettailor.com/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Ticket Tailor's API documentation, in the shape it documents. This source has **not been run against a real Ticket Tailor account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ticket-tailor-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Ticket Tailor**, and fill in the form.

## Signing in

1. **API key**: in Ticket Tailor, **Box office settings → API → Generate a new key**, with read access. A key reads one box office. It is sent as the user name of HTTP basic auth, with an empty password, as Ticket Tailor expects.

**Test source** reads the box office overview. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Ticket Tailor, Box office settings → API → Generate a new key, with read access. It starts with sk_. A key reads one box office. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `event_series` | `id` |  |  |
| `events` | `id` |  | Each date of a series, with start and end times |
| `orders` | `id` |  | Amounts in the smallest unit of the currency (cents), the buyer's name and email, line items as JSON |
| `issued_tickets` | `id` |  | Tickets with their barcode, holder and whether they are checked in |

The API has no filter for what changed, so every stream is read whole on each sync, 100 records a page, each page after the last id of the one before; the warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
