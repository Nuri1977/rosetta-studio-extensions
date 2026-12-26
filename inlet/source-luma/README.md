# Inlet source: Luma

Reads the events, their guests (registrations, approvals, check-ins and tickets), people and person tags of a [Luma](https://luma.com) calendar into a warehouse, through Luma's public API (`https://public-api.luma.com/v1`). The API needs a Luma Plus calendar.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Luma's API documentation, in the shape it documents. This source has **not been run against a real Luma account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-luma-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Luma**, and fill in the form.

## Signing in

1. **API key**: in Luma, open the calendar, then **Settings → Developer → Create API key**. It is sent in the `x-luma-api-key` header and reads one calendar.

**Test source** reads the key's user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Luma, open the calendar → Settings → Developer → Create API key. The API needs Luma Plus; a key reads one calendar. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `events` | `id` |  | Events managed by the calendar, oldest first |
| `guests` | `id` |  | Guests of each event, with approval, check-in, ticket and registration answers |
| `people` | `id` |  | Everyone who joined or subscribed to the calendar |
| `person_tags` | `id` |  |  |

Lists are read 50 a page by cursor. The API has no filter for what changed, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
