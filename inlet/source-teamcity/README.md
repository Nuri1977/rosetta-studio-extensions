# Inlet source: TeamCity

Reads the projects, build configurations, finished builds, agents and users of a [TeamCity](https://www.jetbrains.com/teamcity/) server into a warehouse, through TeamCity's REST API (`/app/rest`). It works with your own TeamCity server and with TeamCity Cloud.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TeamCity's API documentation, in the shape it documents. This source has **not been run against a real TeamCity account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-teamcity-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TeamCity**, and fill in the form.

## Signing in

**Server address**: the address you open TeamCity at, such as `https://teamcity.example.com`, or `https://yourname.teamcity.com` for TeamCity Cloud. Studio must be able to reach it.

**Access token**: in TeamCity, open your profile, then **Access Tokens → Create access token**. The token reads what its user can see; listing users needs a user who may view other users.

**Start date**: read builds started on or after this day. Left empty, every build TeamCity still keeps is read on the first sync.

**Test source** reads the server version. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open TeamCity at, such as https://teamcity.example.com or https://yourname.teamcity.com for TeamCity Cloud. |
| Access token | required | Kept in Studio's keystore. In TeamCity, your profile → Access Tokens → Create access token. |
| Start date | none | Read builds started on or after this day (YYYY-MM-DD). Leave empty for all the builds TeamCity keeps. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects and their parent projects |
| `build_types` | `id` |  | Build configurations and whether they are paused |
| `builds` | `id` | `start_date` | Finished builds (canceled, personal and failed to start included), with status, branch, agent, trigger and times; later syncs read again from a day before the last start saved |
| `agents` | `id` |  | Build agents, authorized or not, with their pool |
| `users` | `id` |  | Users and when they last signed in |

TeamCity writes times as `20261001T080000+0000`; the connector's small [hooks.js](hooks.js) turns them into timestamps, and the start date into a build locator's `sinceDate`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
