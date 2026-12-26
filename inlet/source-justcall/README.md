# Inlet source: JustCall

Reads the calls, users and phone numbers of a [JustCall](https://justcall.io) account into a warehouse, through the JustCall API v2.1 (`https://api.justcall.io/v2.1`), with an API key and secret.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from JustCall's API documentation, in the shape it documents. This source has **not been run against a real JustCall account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-justcall-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → JustCall**, and fill in the form.

## Signing in

1. **API key** and **API secret**: in JustCall, **Settings → Developers** (APIs & Webhooks). They are sent together as `Authorization: <key>:<secret>`.
2. **Calls since** (optional): the first day of calls to read.

**Test source** asks for one user (`GET /v2.1/users?per_page=1`). The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | In JustCall, Settings → Developers (APIs & Webhooks): the API key. |
| API secret | required | Kept in Studio's keystore. The API secret shown next to the key. |
| Calls since | none | Read calls from this date on (YYYY-MM-DD). Empty reads them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `calls` | `id` | `call_at` | Every call, with its direction, type and length; `call_at` is its UTC time. After the first sync only calls from the last one seen on are asked for |
| `users` | `id` |  | Every user of the account |
| `phone_numbers` | `id` |  | Every JustCall number |

Pages come 100 records at a time, following the API's next-page links. Users and phone numbers are read whole on each sync. Recordings, transcripts and SMS are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
