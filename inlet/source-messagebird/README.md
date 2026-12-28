# Inlet source: MessageBird

Reads the SMS messages, contacts, contact groups and balance of a [MessageBird](https://messagebird.com/) (now Bird) account into a warehouse, through its REST API at rest.messagebird.com.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from MessageBird's API documentation, in the shape it documents. This source has **not been run against a real MessageBird account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-messagebird-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MessageBird**, and fill in the form.

## Signing in

**Live access key**: in the MessageBird dashboard, open **Developers**, then **API access**, and copy a live key. It is sent as `Authorization: AccessKey ...`.

**Test source** reads the balance. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Live access key | required | Kept in Studio's keystore. A live API access key from the MessageBird dashboard (Developers, API access). Sent as "Authorization: AccessKey ...". |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `id` |  | SMS messages with direction, sender, text and delivery counts per recipient |
| `contacts` | `id` |  | Contacts with phone number, names, custom details and group and message counts |
| `groups` | `id` |  | Contact groups with their contact counts |
| `balance` | `type` |  | One row with the account balance |

Every stream is read whole each sync. This reads the classic MessageBird REST API; accounts moved to the newer Bird platform API only are not covered yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
