# Inlet source: Windmill

Reads the scripts, flows, apps, schedules, completed jobs, resources, variables and users of a [Windmill](https://www.windmill.dev/) workspace into a warehouse, through Windmill's REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Windmill's API documentation, in the shape it documents. This source has **not been run against a real Windmill account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-windmill-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Windmill**, and fill in the form.

## Signing in

**Windmill address**: `https://app.windmill.dev` for Windmill Cloud, or the address of your own server.

**Token**: made under your account settings **→ Tokens → Create token**. It is sent as `Authorization: Bearer …` and reads with your rights in the workspace.

**Workspace ID**: the workspace's ID, from the workspace settings (not the display name).

**Test source** asks Windmill who you are in that workspace. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Windmill address | `https://app.windmill.dev` | https://app.windmill.dev for Windmill Cloud, or the address of your own Windmill server. |
| Token | required | Kept in Studio's keystore. A token from your account settings → Tokens → Create token. |
| Workspace ID | required | The ID of the workspace to read, shown in the workspace settings (not its display name). |
| Start date | none | Read jobs created from this date on in the first sync, such as 2026-12-01. Leave empty for every job Windmill keeps. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `scripts` | `path` |  | The latest version of each script |
| `flows` | `path` |  | Flows |
| `apps` | `path` |  | Apps |
| `schedules` | `path` |  | Schedules, with their cron expression and arguments |
| `completed_jobs` | `id` | `created_at` | Finished jobs (no results or logs); read from the newest creation time on |
| `resources` | `path` |  | Resources, without their values |
| `variables` | `path` |  | Variables, without their values |
| `users` | `email` |  | Members of the workspace |

Resource and variable values are never read, so no secrets land in the warehouse. Lists are read 100 records a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
