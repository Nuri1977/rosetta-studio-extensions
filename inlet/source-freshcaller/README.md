# Inlet source: Freshcaller

Reads the calls, the users (agents) and the teams of a [Freshcaller](https://www.freshworks.com/freshcaller-cloud-pbx/) account, the Freshworks phone system, into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Freshcaller's API documentation, in the shape it documents. This source has **not been run against a real Freshcaller account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-freshcaller-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Freshcaller**, and fill in the form.

## Signing in

**Account name**: the first part of the address, `acme` for acme.freshcaller.com. **API key**: in Freshcaller, open your profile settings and copy the API key there. It is sent in the `X-Api-Auth` header.

**Test source** asks for one user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account name | required | The first part of your Freshcaller address: acme for acme.freshcaller.com. |
| API key | required | Kept in Studio's keystore. Your API key from Freshcaller (profile picture, Profile settings, API key). Sent in the X-Api-Auth header. |
| Start date | none | Read calls made since this day (YYYY-MM-DD). Empty for 90 days back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Agents and admins, with status, role and teams |
| `teams` | `id` |  | Teams and their members |
| `calls` | `id` | `created_time` | Calls: direction, number, agent, team, queue, duration, participants and recording, by when they were made |

Calls are read by when they were made, so a note added to an older call is not read again; a full refresh reads them all. Users and teams are read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
