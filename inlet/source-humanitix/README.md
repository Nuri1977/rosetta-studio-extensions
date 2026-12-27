# Inlet source: Humanitix

Reads the events, orders, tickets and tags of a [Humanitix](https://humanitix.com) organiser account into a warehouse, through the Humanitix public API (`https://api.humanitix.com/v1`). Orders and tickets are read event by event.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Humanitix's API documentation, in the shape it documents. This source has **not been run against a real Humanitix account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-humanitix-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Humanitix**, and fill in the form.

## Signing in

**API key**: in the Humanitix console, **Account → Advanced → API key**, with read access to Events, Orders and Tickets. It is sent in the `x-api-key` header.

**Test source** counts your events. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In the Humanitix console, Account → Advanced → API key. Give it read access to Events, Orders and Tickets. |
| Start date | none | The first sync reads orders and tickets changed on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `events` | `_id` |  | Every event, 100 a page |
| `orders` | `_id` | `updated_at` | Per event, read with since on later syncs |
| `tickets` | `_id` | `updated_at` | Per event, read with since on later syncs |
| `tags` | `_id` |  | Your event tags |

Events and tags are read whole on each sync. Orders and tickets are read event by event with `since`, so a later sync reads only what changed. Humanitix allows 200 requests a minute.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
