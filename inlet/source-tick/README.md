# Inlet source: Tick

Reads the clients, projects, tasks, users and time entries of a [Tick](https://www.tickspot.com) time tracking subscription into a warehouse, through the Tick API v2 (`https://www.tickspot.com/<subscription>/api/v2`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tick's API documentation, in the shape it documents. This source has **not been run against a real Tick account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tick-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tick**, and fill in the form.

## Signing in

1. **Subscription ID**: the number in your Tick address, `12345` for `www.tickspot.com/12345/`.
2. **API token**: in Tick, **My Profile → API Token** for that subscription. It is sent as `Authorization: Token token=…`.
3. **Contact email**: Tick asks each API client to send an email in its User-Agent so it can get in touch about problems. Use the address you want Tick to write to.

**Test source** reads your own Tick profile. The token is kept in Studio's keystore. An administrator's token sees every user and project; other users see only their own.

## Settings

| Field | Default | Notes |
|---|---|---|
| Subscription ID | required | The number in your Tick address: 12345 for www.tickspot.com/12345/. |
| API token | required | Kept in Studio's keystore. In Tick, your profile (My Profile) → API Token for this subscription. |
| Contact email | required | Tick asks every API client to name an email it can write to if something goes wrong; it is sent in the User-Agent header. |
| Start date | none | The first sync reads time entries changed on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `clients` | `id` |  | Every client, open or archived |
| `projects` | `id` |  | Open and closed projects, 100 a page, with `state` saying which |
| `tasks` | `id` |  | Open and closed tasks across projects, with `state` |
| `users` | `id` |  | Current users, in one answer |
| `entries` | `id` | `updated_at` | Time entries changed since the last sync (the `updated_at` filter), 100 a page |

Only entries are read incrementally; Tick's other lists have no changed-since filter, so they are read whole each time. Deleted entries are not seen.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
