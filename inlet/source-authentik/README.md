# Inlet source: authentik

Reads the users, groups, applications, providers and events (the audit log) of an [authentik](https://goauthentik.io) server into a warehouse, through its API (`/api/v3`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from authentik's API documentation, in the shape it documents. This source has **not been run against a real authentik account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-authentik-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → authentik**, and fill in the form.

## Signing in

**authentik address**: the address you open authentik at.

**API token**: in the admin interface, **Directory** → **Tokens and App passwords** → **Create**, with the intent **API Token**. authentik lists only what the token's user may view, so give that user view permissions on users, groups, applications, providers and events (or use an administrator).

**Test source** reads who the token signs in as. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| authentik address | required | The address you open authentik at, such as https://auth.example.com. |
| API token | required | Kept in Studio's keystore. In the authentik admin interface, Directory → Tokens and App passwords → Create, with the intent API Token. Its user needs to be allowed to view users, groups, applications, providers and events. |
| Events since | none | The first sync reads events from this date (YYYY-MM-DD); later syncs read only new ones. Empty means the last 90 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `pk` |  | Users, with their group IDs |
| `groups` | `pk` |  | Groups, with member IDs |
| `applications` | `pk` |  | Applications |
| `providers` | `pk` |  | Providers of every kind |
| `events` | `pk` | `created` | Events, newest first, read only since the last sync |

Users, groups, applications and providers have no changed-since filter, so they are read whole on each sync. Events are read newest first and the read stops at the last sync's newest event.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
