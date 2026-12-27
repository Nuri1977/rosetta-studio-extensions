# Inlet source: Staffbase

Reads the users, news posts, channels, spaces and groups of a [Staffbase](https://staffbase.com/) employee app or intranet into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Staffbase's API documentation, in the shape it documents. This source has **not been run against a real Staffbase account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-staffbase-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Staffbase**, and fill in the form.

## Signing in

**API token**: in Staffbase Studio, **Advanced → API access** (administrators), then make a token. It is sent as given after `Basic` in the `Authorization` header, as Staffbase asks.

**Host**: `app.staffbase.com`, or `us1.staffbase.com` for apps hosted in the US.

**Test source** reads the first user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Staffbase API token: Studio → Advanced → API access (administrators). Sent as given after Basic in the Authorization header. |
| Host | `app.staffbase.com` | The Staffbase API host for your app's region: app.staffbase.com, or us1.staffbase.com for apps hosted in the US. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Every user, with status, groups and profile fields |
| `posts` | `id` |  | News posts, with their contents in each language |
| `channels` | `id` |  | News channels |
| `spaces` | `id` |  | Spaces |
| `groups` | `id` |  | User groups |

Everything is read whole each sync, 100 to a page. Profile fields and post contents are kept as JSON.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
