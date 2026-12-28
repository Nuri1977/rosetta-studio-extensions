# Inlet source: Termii

Reads a [Termii](https://termii.com/) messaging account into a warehouse: the wallet balance, the history of messages sent with their cost and status, the sender IDs asked for, and the phonebooks with their contacts.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Termii's API documentation, in the shape it documents. This source has **not been run against a real Termii account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-termii-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Termii**, and fill in the form.

## Signing in

The **API key** from the Termii dashboard, sent as the api_key parameter, and the **base URL** shown beside it (https://api.ng.termii.com unless the dashboard gives another).

**Test source** reads the balance.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The API key from the Termii dashboard. |
| Base URL | `https://api.ng.termii.com` | The base URL shown beside the API key in the dashboard; each account may have its own. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `balance` | `user` |  | The wallet balance and its currency |
| `messages` | `message_id` |  | One row per message in the account's message history |
| `sender_ids` | `sender_id` |  | One row per sender ID asked for, with its approval status |
| `phonebooks` | `id` |  | One row per phonebook |
| `contacts` | `id` |  | One row per contact of each phonebook |

Every stream is read whole on each sync: Termii's message history has no filter by time. Sender IDs, phonebooks and contacts are read page by page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
