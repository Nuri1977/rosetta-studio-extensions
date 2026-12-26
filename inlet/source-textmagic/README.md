# Inlet source: Textmagic

Reads the text messages a [Textmagic](https://www.textmagic.com) account sent and received, its sending sessions, contacts and lists into a warehouse, through the Textmagic REST API v2 (`https://rest.textmagic.com/api/v2`). It only reads; it sends nothing.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Textmagic's API documentation, in the shape it documents. This source has **not been run against a real Textmagic account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-textmagic-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Textmagic**, and fill in the form.

## Signing in

1. **Username**: your Textmagic username, shown on the API settings page.
2. **API key**: in Textmagic, **Services → API → API settings → Add new API key**. Both go in the `X-TM-Username` and `X-TM-Key` headers.

**Test source** reads your own Textmagic profile. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Username | required | Your Textmagic username, shown on the API settings page. |
| API key | required | Kept in Studio's keystore. In Textmagic, Services → API → API settings → Add new API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `id` |  | Sent messages, with status, price and parts, 100 a page |
| `replies` | `id` |  | Inbound replies |
| `sessions` | `id` |  | Sending sessions (one per send to many numbers) |
| `contacts` | `id` |  | Contacts, with their lists and custom fields as JSON |
| `lists` | `id` |  | Contact lists, with member counts |

The API has no filter for what changed on its plain lists, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
