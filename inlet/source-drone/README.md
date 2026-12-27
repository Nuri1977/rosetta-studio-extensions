# Inlet source: Drone CI

Reads the repositories, builds and cron jobs of a [Drone CI](https://www.drone.io) server, self-hosted or Drone Cloud, into a warehouse, through the Drone REST API (`<your server>/api`). It reads build history, not build logs or secrets.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Drone's API documentation, in the shape it documents. This source has **not been run against a real Drone account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-drone-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Drone CI**, and fill in the form.

## Signing in

**Server address**: the address of your Drone server, such as `https://drone.example.com`.

**Personal token**: in the Drone web interface, click your avatar → **User settings** and copy **Your Personal Token**. The source reads the repositories that this user can see.

**Test source** reads your user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address of your Drone server, such as https://drone.example.com (or https://cloud.drone.io). |
| Personal token | required | Kept in Studio's keystore. In the Drone web interface, your user settings (avatar → User settings) → Your Personal Token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `repos` | `id` |  | Repositories the user can see, active or not |
| `builds` | `id` |  | Builds of every active repository, newest first, read whole each time |
| `crons` | `id` |  | Cron jobs of every active repository |

Builds and cron jobs are read only for repositories that are switched on in Drone; inactive ones have none.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
