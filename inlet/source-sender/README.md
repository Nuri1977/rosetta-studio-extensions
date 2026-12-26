# Inlet source: Sender

Reads the subscribers, groups and campaigns of a [Sender](https://www.sender.net) email marketing account into a warehouse, through the Sender API v2 (`https://api.sender.net/v2`), with an API access token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sender's API documentation, in the shape it documents. This source has **not been run against a real Sender account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sender-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sender**, and fill in the form.

## Signing in

1. **API access token**: in Sender, **Settings → API access tokens**, create a token. It is sent as `Authorization: Bearer <token>`.

**Test source** lists the groups (`GET /v2/groups`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API access token | required | Kept in Studio's keystore. In Sender, Settings → API access tokens: create a token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `subscribers` | `id` |  | Every subscriber, with its email status, groups (`subscriber_tags`) and custom field values (`columns`) |
| `groups` | `id` |  | Every group, with its subscriber counts |
| `campaigns` | `id` |  | Every campaign, with its status, send times and open, click and bounce counts (no HTML) |

Pages come 100 records at a time, until the answer has no `links.next`. Every stream is read whole on each sync. Sender gives times as text without a time zone; they are read as the computer's local time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
