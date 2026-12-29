# Inlet source: Mailshake

Reads the campaigns, opens, clicks and replies of a [Mailshake](https://mailshake.com/) team into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mailshake's API documentation, in the shape it documents. This source has **not been run against a real Mailshake account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mailshake-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mailshake**, and fill in the form.

## Signing in

**API key**: in Mailshake, **Extensions → API**. It is sent as a bearer token.

**Start date** limits the first read of opens, clicks and replies.

**Test source** reads the signed-in user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Mailshake API key: Extensions → API. |
| Start date | `2017-01-01` | Opens, clicks and replies from this day on (YYYY-MM-DD) on the first sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `campaigns` | `id` |  | Every campaign, with its sender and messages |
| `opens` | `id` | `action_date` | Email opens, with the recipient and campaign |
| `clicks` | `id` | `action_date` | Link clicks, with the link |
| `replies` | `id` | `action_date` | Replies, with the subject and plain text body |

Opens, clicks and replies ask Mailshake only for activity since the last saved time (less a day, for late arrivals) with its `since` filter; dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
