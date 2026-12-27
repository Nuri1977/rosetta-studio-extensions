# Inlet source: Fleet

Reads the hosts, teams, users, policies, queries and software of a [Fleet](https://fleetdm.com) device management server into a warehouse, through its REST API (`<your Fleet>/api/v1/fleet`). It works with self-hosted Fleet and Fleet's managed cloud.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Fleet's API documentation, in the shape it documents. This source has **not been run against a real Fleet account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fleet-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Fleet**, and fill in the form.

## Signing in

**Fleet address**: the address you open Fleet at, such as `https://fleet.example.com`.

**API token**: in Fleet, your avatar → **My account → Get API token**. For a lasting connection, make an API-only user with the Observer role and use its token.

**Test source** reads the signed-in user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Fleet address | required | The address you open Fleet at, such as https://fleet.example.com. |
| API token | required | Kept in Studio's keystore. In Fleet, your avatar → My account → Get API token, or an API-only user's token (Observer role is enough). |
| Read software | `true` | Also read the software titles found on hosts. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `hosts` | `id` |  | Hosts, with platform, OS, team and failing policy count |
| `teams` | `id` |  | Teams (Fleet Premium) |
| `users` | `id` |  | Users and their roles |
| `policies` | `id` |  | Global policies, with passing and failing host counts |
| `queries` | `id` |  | Saved queries |
| `software` | `id` |  | Software titles found on hosts, with their versions |

Lists page with page (from 0) and per_page. The API has no changed-since filter on them, so every stream is a full refresh. Teams answer only on Fleet Premium.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
